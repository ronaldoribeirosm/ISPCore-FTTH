using ISPCore.Domain.Entities.Finance;
using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities;

public class Client : SoftDeleteEntity
{
    public Guid CompanyId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Document { get; set; } = string.Empty;
    public DocumentType DocumentType { get; set; }
    public string? Rg { get; set; }
    public DateOnly? BirthDate { get; set; }
    public string? Phone { get; set; }
    public string? WhatsApp { get; set; }
    public string? Email { get; set; }
    public ClientStatus Status { get; set; } = ClientStatus.Active;

    public Address? Address { get; set; }
    public ICollection<Contract> Contracts { get; set; } = [];
    public ICollection<Ticket> Tickets { get; set; } = [];
    public ICollection<Invoice> Invoices { get; set; } = [];
}
