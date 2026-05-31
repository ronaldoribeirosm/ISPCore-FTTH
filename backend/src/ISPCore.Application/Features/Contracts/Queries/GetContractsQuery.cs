using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using ISPCore.Shared.Pagination;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Contracts.Queries;

public record GetContractsQuery(Guid CompanyId, Guid? ClientId, string? Status, string? ClientName, int Page = 1, int PageSize = 20)
    : IRequest<PagedResult<ContractDto>>;

public class GetContractsQueryHandler(IAppDbContext db) : IRequestHandler<GetContractsQuery, PagedResult<ContractDto>>
{
    public async Task<PagedResult<ContractDto>> Handle(GetContractsQuery request, CancellationToken ct)
    {
        var query = db.Contracts
            .Include(c => c.Client)
            .Include(c => c.Plan)
            .Where(c => c.Client.CompanyId == request.CompanyId);

        if (request.ClientId.HasValue)
            query = query.Where(c => c.ClientId == request.ClientId);

        if (!string.IsNullOrEmpty(request.ClientName))
            query = query.Where(c => c.Client.Name.ToLower().Contains(request.ClientName.ToLower()));

        if (!string.IsNullOrEmpty(request.Status) && Enum.TryParse<ContractStatus>(request.Status, out var statusEnum))
            query = query.Where(c => c.Status == statusEnum);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new ContractDto(c.Id, c.ClientId, c.Client.Name, c.PlanId, c.Plan.Name, c.ActivationDate, c.ExpiryDate, c.Status.ToString(), c.CreatedAt))
            .ToListAsync(ct);

        return PagedResult<ContractDto>.Create(items, total, request.Page, request.PageSize);
    }
}
