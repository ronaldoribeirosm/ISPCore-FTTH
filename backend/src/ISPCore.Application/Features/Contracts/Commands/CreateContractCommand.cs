using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities;
using ISPCore.Shared.Result;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Contracts.Commands;

public record CreateContractCommand(CreateContractDto Dto) : IRequest<Result<ContractDto>>;

public class CreateContractCommandHandler(IAppDbContext db) : IRequestHandler<CreateContractCommand, Result<ContractDto>>
{
    public async Task<Result<ContractDto>> Handle(CreateContractCommand request, CancellationToken ct)
    {
        var client = await db.Clients.FirstOrDefaultAsync(c => c.Id == request.Dto.ClientId, ct);
        if (client is null) return Result<ContractDto>.Failure("Cliente não encontrado.");

        var plan = await db.Plans.FirstOrDefaultAsync(p => p.Id == request.Dto.PlanId, ct);
        if (plan is null) return Result<ContractDto>.Failure("Plano não encontrado.");

        var contract = new Contract
        {
            ClientId = request.Dto.ClientId,
            PlanId = request.Dto.PlanId,
            OltId = request.Dto.OltId,
            OnuId = request.Dto.OnuId,
            CtoId = request.Dto.CtoId,
            CtoPort = request.Dto.CtoPort,
            ActivationDate = request.Dto.ActivationDate,
            ExpiryDate = request.Dto.ExpiryDate,
        };
        db.Contracts.Add(contract);
        await db.SaveChangesAsync(ct);

        return Result<ContractDto>.Success(new ContractDto(contract.Id, client.Id, client.Name, plan.Id, plan.Name, contract.ActivationDate, contract.ExpiryDate, contract.Status.ToString(), contract.CreatedAt));
    }
}
