using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities;
using ISPCore.Shared.Result;
using MediatR;

namespace ISPCore.Application.Features.Plans.Commands;

public record CreatePlanCommand(Guid CompanyId, CreatePlanDto Dto) : IRequest<Result<PlanDto>>;

public class CreatePlanCommandHandler(IAppDbContext db) : IRequestHandler<CreatePlanCommand, Result<PlanDto>>
{
    public async Task<Result<PlanDto>> Handle(CreatePlanCommand request, CancellationToken ct)
    {
        var plan = new Plan
        {
            CompanyId = request.CompanyId,
            Name = request.Dto.Name,
            DownloadMbps = request.Dto.DownloadMbps,
            UploadMbps = request.Dto.UploadMbps,
            Price = request.Dto.Price,
            LoyaltyMonths = request.Dto.LoyaltyMonths,
            Description = request.Dto.Description,
            IsActive = true
        };
        db.Plans.Add(plan);
        await db.SaveChangesAsync(ct);
        return Result<PlanDto>.Success(new PlanDto(plan.Id, plan.Name, plan.DownloadMbps, plan.UploadMbps, plan.Price, plan.LoyaltyMonths, plan.Description, plan.IsActive, plan.CreatedAt));
    }
}
