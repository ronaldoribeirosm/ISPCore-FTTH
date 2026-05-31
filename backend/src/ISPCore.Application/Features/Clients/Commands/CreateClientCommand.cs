using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities;
using ISPCore.Domain.Enums;
using ISPCore.Shared.Result;
using MediatR;

namespace ISPCore.Application.Features.Clients.Commands;

public record CreateClientCommand(Guid CompanyId, CreateClientDto Dto) : IRequest<Result<Guid>>;

public class CreateClientCommandHandler(IAppDbContext db)
    : IRequestHandler<CreateClientCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateClientCommand request, CancellationToken ct)
    {
        var dto = request.Dto;
        var client = new Client
        {
            CompanyId = request.CompanyId,
            Name = dto.Name,
            Document = dto.Document,
            DocumentType = Enum.Parse<DocumentType>(dto.DocumentType),
            Rg = dto.Rg,
            BirthDate = dto.BirthDate,
            Phone = dto.Phone,
            WhatsApp = dto.WhatsApp,
            Email = dto.Email,
            Address = new Address
            {
                ZipCode = dto.Address.ZipCode,
                Street = dto.Address.Street,
                Number = dto.Address.Number,
                Complement = dto.Address.Complement,
                District = dto.Address.District,
                City = dto.Address.City,
                State = dto.Address.State,
                Latitude = dto.Address.Latitude,
                Longitude = dto.Address.Longitude
            }
        };

        db.Clients.Add(client);
        await db.SaveChangesAsync(ct);
        return Result<Guid>.Success(client.Id);
    }
}
