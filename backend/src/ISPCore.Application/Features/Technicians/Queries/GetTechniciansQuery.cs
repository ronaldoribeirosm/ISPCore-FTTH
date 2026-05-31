using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Technicians.Queries;

public record GetTechniciansQuery(Guid CompanyId, bool? ActiveOnly = null) : IRequest<List<TechnicianDto>>;

public class GetTechniciansQueryHandler(IAppDbContext db) : IRequestHandler<GetTechniciansQuery, List<TechnicianDto>>
{
    public async Task<List<TechnicianDto>> Handle(GetTechniciansQuery request, CancellationToken ct)
    {
        var query = db.Technicians
            .Include(t => t.User)
            .Where(t => t.CompanyId == request.CompanyId);

        if (request.ActiveOnly.HasValue)
            query = query.Where(t => t.IsActive == request.ActiveOnly);

        return await query
            .OrderBy(t => t.User.Name)
            .Select(t => new TechnicianDto(t.Id, t.UserId, t.User.Name, t.Team, t.Phone, t.Vehicle, t.IsActive))
            .ToListAsync(ct);
    }
}
