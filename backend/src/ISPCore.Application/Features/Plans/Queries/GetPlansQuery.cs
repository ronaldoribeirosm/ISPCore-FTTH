using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Plans.Queries;

public record GetPlansQuery(Guid CompanyId, bool? ActiveOnly = true) : IRequest<List<PlanDto>>;

public class GetPlansQueryHandler(IAppDbContext db) : IRequestHandler<GetPlansQuery, List<PlanDto>>
{
    public async Task<List<PlanDto>> Handle(GetPlansQuery request, CancellationToken ct)
    {
        var query = db.Plans.Where(p => p.CompanyId == request.CompanyId);
        if (request.ActiveOnly == true)
            query = query.Where(p => p.IsActive);

        return await query
            .OrderBy(p => p.Price)
            .Select(p => new PlanDto(p.Id, p.Name, p.DownloadMbps, p.UploadMbps, p.Price, p.LoyaltyMonths, p.Description, p.IsActive, p.CreatedAt))
            .ToListAsync(ct);
    }
}
