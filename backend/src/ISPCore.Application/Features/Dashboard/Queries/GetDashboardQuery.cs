using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Dashboard.Queries;

public record GetOperationalDashboardQuery(Guid CompanyId) : IRequest<DashboardOperationalDto>;

public class GetOperationalDashboardQueryHandler(IAppDbContext db)
    : IRequestHandler<GetOperationalDashboardQuery, DashboardOperationalDto>
{
    public async Task<DashboardOperationalDto> Handle(GetOperationalDashboardQuery request, CancellationToken ct)
    {
        var companyId = request.CompanyId;
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);

        var activeClients = await db.Clients.CountAsync(c => c.CompanyId == companyId && c.Status == ClientStatus.Active, ct);
        var suspendedClients = await db.Clients.CountAsync(c => c.CompanyId == companyId && c.Status == ClientStatus.Suspended, ct);
        var openTickets = await db.Tickets.CountAsync(t => t.CompanyId == companyId && t.Status != TicketStatus.Closed && t.Status != TicketStatus.Resolved, ct);
        var pendingOrders = await db.WorkOrders.CountAsync(w => w.CompanyId == companyId && w.Status == WorkOrderStatus.Pending, ct);

        var monthlyRevenue = await db.Invoices
            .Where(i => i.CompanyId == companyId && i.Status == InvoiceStatus.Paid && i.PaidAt >= monthStart)
            .SumAsync(i => i.Amount, ct);

        var annualRevenue = await db.Invoices
            .Where(i => i.CompanyId == companyId && i.Status == InvoiceStatus.Paid && i.PaidAt >= new DateTime(now.Year, 1, 1))
            .SumAsync(i => i.Amount, ct);

        var techniciansInField = await db.WorkOrders
            .CountAsync(w => w.CompanyId == companyId && w.Status == WorkOrderStatus.InProgress, ct);

        var availableCtoPorts = await db.CtoPorts
            .Include(p => p.Cto)
            .CountAsync(p => p.Cto.CompanyId == companyId && p.Status == CtoPortStatus.Free, ct);

        var recentTickets = await db.Tickets
            .Include(t => t.Client)
            .Where(t => t.CompanyId == companyId)
            .OrderByDescending(t => t.CreatedAt)
            .Take(5)
            .Select(t => new TicketDto(t.Id, t.ClientId, t.Client.Name, t.Title, t.Category.ToString(), t.Priority.ToString(), t.Status.ToString(), t.CreatedAt, t.UpdatedAt))
            .ToListAsync(ct);

        var recentOrders = await db.WorkOrders
            .Include(w => w.Client)
            .Where(w => w.CompanyId == companyId)
            .OrderByDescending(w => w.CreatedAt)
            .Take(5)
            .Select(w => new WorkOrderDto(w.Id, w.ClientId, w.Client.Name, null, w.Type.ToString(), w.Status.ToString(), w.ScheduledDate, w.ScheduledTime, w.CreatedAt))
            .ToListAsync(ct);

        return new DashboardOperationalDto(
            activeClients, suspendedClients, openTickets, pendingOrders,
            monthlyRevenue, annualRevenue, techniciansInField, availableCtoPorts,
            recentTickets, recentOrders
        );
    }
}
