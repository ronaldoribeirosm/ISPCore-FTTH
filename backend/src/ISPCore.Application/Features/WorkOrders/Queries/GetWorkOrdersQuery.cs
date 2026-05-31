using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities.Operations;
using ISPCore.Domain.Enums;
using ISPCore.Shared.Pagination;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.WorkOrders.Queries;

public record GetWorkOrdersQuery(Guid CompanyId, string? Status, string? Type, Guid? TechnicianId, int Page = 1, int PageSize = 20)
    : IRequest<PagedResult<WorkOrderDto>>;

public class GetWorkOrdersQueryHandler(IAppDbContext db) : IRequestHandler<GetWorkOrdersQuery, PagedResult<WorkOrderDto>>
{
    public async Task<PagedResult<WorkOrderDto>> Handle(GetWorkOrdersQuery request, CancellationToken ct)
    {
        var query = db.WorkOrders
            .Include(w => w.Client)
            .Include(w => w.Technician).ThenInclude(t => t!.User)
            .Where(w => w.CompanyId == request.CompanyId);

        if (!string.IsNullOrEmpty(request.Status) && Enum.TryParse<WorkOrderStatus>(request.Status, out var statusEnum))
            query = query.Where(w => w.Status == statusEnum);

        if (!string.IsNullOrEmpty(request.Type) && Enum.TryParse<WorkOrderType>(request.Type, out var typeEnum))
            query = query.Where(w => w.Type == typeEnum);

        if (request.TechnicianId.HasValue)
            query = query.Where(w => w.TechnicianId == request.TechnicianId);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(w => w.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(w => new WorkOrderDto(
                w.Id, w.ClientId, w.Client.Name,
                w.Technician != null ? w.Technician.User.Name : null,
                w.Type.ToString(), w.Status.ToString(),
                w.ScheduledDate, w.ScheduledTime, w.CreatedAt))
            .ToListAsync(ct);

        return PagedResult<WorkOrderDto>.Create(items, total, request.Page, request.PageSize);
    }
}
