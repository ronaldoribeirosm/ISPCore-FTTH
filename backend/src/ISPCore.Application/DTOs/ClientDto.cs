namespace ISPCore.Application.DTOs;

public record ClientDto(
    Guid Id, string Name, string Document, string DocumentType,
    string? Phone, string? WhatsApp, string? Email, string Status,
    string? City, string? PlanName, DateTime? LastPayment, DateTime CreatedAt
);

public record ClientDetailDto(
    Guid Id, string Name, string Document, string DocumentType,
    string? Rg, DateOnly? BirthDate, string? Phone, string? WhatsApp,
    string? Email, string Status, AddressDto? Address, DateTime CreatedAt
);

public record AddressDto(
    Guid Id, string ZipCode, string Street, string Number,
    string? Complement, string District, string City, string State,
    decimal? Latitude, decimal? Longitude
);

public record CreateClientDto(
    string Name, string Document, string DocumentType,
    string? Rg, DateOnly? BirthDate, string? Phone,
    string? WhatsApp, string? Email, CreateAddressDto Address
);

public record CreateAddressDto(
    string ZipCode, string Street, string Number, string? Complement,
    string District, string City, string State,
    decimal? Latitude, decimal? Longitude
);

public record UpdateClientDto(
    string Name, string? Phone, string? WhatsApp, string? Email
);
