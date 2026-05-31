using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/finance")]
[Authorize]
public class FinanceController(ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet("invoices")]
    public async Task<IActionResult> GetInvoices([FromQuery] string? status, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = db.Invoices.Include(i => i.Client).Where(i => i.CompanyId == currentUser.CompanyId);
        if (!string.IsNullOrEmpty(status)) query = query.Where(i => i.Status.ToString() == status);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(i => i.DueDate)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(i => new InvoiceDto(i.Id, i.ClientId, i.Client.Name, i.Amount, i.DueDate, i.PaidAt, i.Status.ToString(), i.Reference))
            .ToListAsync();

        return Ok(new { items, total, page, pageSize });
    }

    [HttpPost("invoices/{id}/pay")]
    public async Task<IActionResult> PayInvoice(Guid id)
    {
        var invoice = await db.Invoices.FirstOrDefaultAsync(i => i.Id == id && i.CompanyId == currentUser.CompanyId);
        if (invoice is null) return NotFound();
        invoice.MarkAsPaid();
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpGet("indicators")]
    public async Task<IActionResult> GetIndicators()
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);

        var monthlyRevenue = await db.Invoices
            .Where(i => i.CompanyId == currentUser.CompanyId && i.Status == InvoiceStatus.Paid && i.PaidAt >= monthStart)
            .SumAsync(i => i.Amount);

        var annualRevenue = await db.Invoices
            .Where(i => i.CompanyId == currentUser.CompanyId && i.Status == InvoiceStatus.Paid && i.PaidAt >= new DateTime(now.Year, 1, 1))
            .SumAsync(i => i.Amount);

        var totalClients = await db.Clients.CountAsync(c => c.CompanyId == currentUser.CompanyId && c.Status == ClientStatus.Active);
        var overdueInvoices = await db.Invoices.CountAsync(i => i.CompanyId == currentUser.CompanyId && i.Status == InvoiceStatus.Overdue);
        var defaultRate = totalClients > 0 ? (decimal)overdueInvoices / totalClients * 100 : 0;
        var avgTicket = totalClients > 0 ? monthlyRevenue / totalClients : 0;

        return Ok(new FinanceIndicatorsDto(monthlyRevenue, annualRevenue, defaultRate, avgTicket, totalClients, overdueInvoices));
    }
}
