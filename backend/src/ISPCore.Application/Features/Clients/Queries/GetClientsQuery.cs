using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using ISPCore.Shared.Pagination;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Clients.Queries;

public record GetClientsQuery(
    Guid CompanyId, string? Name, string? Document,
    string? Status, string? City, int Page = 1, int PageSize = 20
) : IRequest<PagedResult<ClientDto>>;

public class GetClientsQueryHandler(IAppDbContext db)
    : IRequestHandler<GetClientsQuery, PagedResult<ClientDto>>
{
    public async Task<PagedResult<ClientDto>> Handle(GetClientsQuery request, CancellationToken ct)
    {
        var query = db.Clients
            .Include(c => c.Address)
            .Include(c => c.Contracts).ThenInclude(ct2 => ct2.Plan)
            .Include(c => c.Invoices)
            .Where(c => c.CompanyId == request.CompanyId);

        if (!string.IsNullOrEmpty(request.Name))
            query = query.Where(c => c.Name.ToLower().Contains(request.Name.ToLower()));

        if (!string.IsNullOrEmpty(request.Document))
            query = query.Where(c => c.Document.Contains(request.Document));

        if (!string.IsNullOrEmpty(request.Status) && Enum.TryParse<ClientStatus>(request.Status, out var statusEnum))
            query = query.Where(c => c.Status == statusEnum);

        if (!string.IsNullOrEmpty(request.City))
            query = query.Where(c => c.Address != null && c.Address.City.ToLower().Contains(request.City.ToLower()));

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(c => c.Name)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new ClientDto(
                c.Id, c.Name, c.Document, c.DocumentType.ToString(),
                c.Phone, c.WhatsApp, c.Email, c.Status.ToString(),
                c.Address != null ? c.Address.City : null,
                c.Contracts.OrderByDescending(ct2 => ct2.CreatedAt).Select(ct2 => ct2.Plan.Name).FirstOrDefault(),
                c.Invoices.Where(i => i.Status == InvoiceStatus.Paid).Max(i => (DateTime?)i.PaidAt),
                c.CreatedAt
            ))
            .ToListAsync(ct);

        return PagedResult<ClientDto>.Create(items, total, request.Page, request.PageSize);
    }
}
