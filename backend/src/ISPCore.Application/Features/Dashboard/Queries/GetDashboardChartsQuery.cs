using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Dashboard.Queries;

public record GetDashboardChartsQuery(Guid CompanyId) : IRequest<DashboardChartsDto>;

public class GetDashboardChartsQueryHandler(IAppDbContext db)
    : IRequestHandler<GetDashboardChartsQuery, DashboardChartsDto>
{
    public async Task<DashboardChartsDto> Handle(GetDashboardChartsQuery request, CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var twelveMonthsAgo = now.AddMonths(-11);
        var startOfPeriod = new DateTime(twelveMonthsAgo.Year, twelveMonthsAgo.Month, 1);

        // Revenue by month (paid invoices, last 12 months)
        var paidInvoices = await db.Invoices
            .Where(i => i.CompanyId == request.CompanyId
                     && i.Status == InvoiceStatus.Paid
                     && i.PaidAt >= startOfPeriod)
            .Select(i => new { i.PaidAt, i.Amount })
            .ToListAsync(ct);

        var revenueByMonth = Enumerable.Range(0, 12)
            .Select(offset =>
            {
                var date = now.AddMonths(-11 + offset);
                var month = new DateTime(date.Year, date.Month, 1);
                var next = month.AddMonths(1);
                var total = paidInvoices
                    .Where(i => i.PaidAt >= month && i.PaidAt < next)
                    .Sum(i => i.Amount);
                return new MonthlyDataPoint(date.ToString("MMM/yy"), total);
            })
            .ToList();

        // New clients by month (last 12 months)
        var newClients = await db.Clients
            .Where(c => c.CompanyId == request.CompanyId && c.CreatedAt >= startOfPeriod)
            .Select(c => c.CreatedAt)
            .ToListAsync(ct);

        var newClientsByMonth = Enumerable.Range(0, 12)
            .Select(offset =>
            {
                var date = now.AddMonths(-11 + offset);
                var month = new DateTime(date.Year, date.Month, 1);
                var next = month.AddMonths(1);
                var count = newClients.Count(d => d >= month && d < next);
                return new MonthlyDataPoint(date.ToString("MMM/yy"), count);
            })
            .ToList();

        // Tickets by category (all time for the company)
        var ticketsByCategory = await db.Tickets
            .Where(t => t.CompanyId == request.CompanyId)
            .GroupBy(t => t.Category)
            .Select(g => new CategoryDataPoint(g.Key.ToString(), g.Count()))
            .ToListAsync(ct);

        return new DashboardChartsDto(revenueByMonth, newClientsByMonth, ticketsByCategory);
    }
}
