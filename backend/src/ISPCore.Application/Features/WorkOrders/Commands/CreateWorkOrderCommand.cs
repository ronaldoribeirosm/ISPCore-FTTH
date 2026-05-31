using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities;
using ISPCore.Domain.Enums;
using ISPCore.Shared.Result;
using MediatR;

namespace ISPCore.Application.Features.WorkOrders.Commands;

public record CreateWorkOrderCommand(Guid CompanyId, CreateWorkOrderDto Dto) : IRequest<Result<WorkOrderDto>>;

public class CreateWorkOrderCommandHandler(IAppDbContext db) : IRequestHandler<CreateWorkOrderCommand, Result<WorkOrderDto>>
{
    public async Task<Result<WorkOrderDto>> Handle(CreateWorkOrderCommand request, CancellationToken ct)
    {
        if (!Enum.TryParse<WorkOrderType>(request.Dto.Type, out var type))
            return Result<WorkOrderDto>.Failure("Tipo de OS inválido.");

        var wo = new WorkOrder
        {
            CompanyId = request.CompanyId,
            ClientId = request.Dto.ClientId,
            TicketId = request.Dto.TicketId,
            TechnicianId = request.Dto.TechnicianId,
            Type = type,
            Status = WorkOrderStatus.Pending,
            ScheduledDate = request.Dto.ScheduledDate,
            ScheduledTime = request.Dto.ScheduledTime,
            Observations = request.Dto.Observations
        };
        db.WorkOrders.Add(wo);
        await db.SaveChangesAsync(ct);

        return Result<WorkOrderDto>.Success(new WorkOrderDto(wo.Id, wo.ClientId, "", null, wo.Type.ToString(), wo.Status.ToString(), wo.ScheduledDate, wo.ScheduledTime, wo.CreatedAt));
    }
}
