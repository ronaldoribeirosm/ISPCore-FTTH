using ISPCore.Domain.Entities.Finance;
using ISPCore.Domain.Entities.Network;
using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities;

public class Contract : BaseEntity
{
    public Guid ClientId { get; set; }
    public Guid PlanId { get; set; }
    public Guid? OltId { get; set; }
    public Guid? OnuId { get; set; }
    public Guid? CtoId { get; set; }
    public int? CtoPort { get; set; }
    public DateOnly ActivationDate { get; set; }
    public DateOnly? ExpiryDate { get; set; }
    public ContractStatus Status { get; set; } = ContractStatus.Active;

    public Client Client { get; set; } = null!;
    public Plan Plan { get; set; } = null!;
    public Olt? Olt { get; set; }
    public Onu? Onu { get; set; }
    public Cto? Cto { get; set; }
    public ICollection<Invoice> Invoices { get; set; } = [];

    public void Suspend() => Status = ContractStatus.Suspended;
    public void Reactivate() => Status = ContractStatus.Active;
    public void Cancel() => Status = ContractStatus.Cancelled;
}
