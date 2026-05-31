using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities.Finance;

public class Invoice : BaseEntity
{
    public Guid CompanyId { get; set; }
    public Guid ContractId { get; set; }
    public Guid ClientId { get; set; }
    public decimal Amount { get; set; }
    public DateOnly DueDate { get; set; }
    public DateTime? PaidAt { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Pending;
    public string? Reference { get; set; }

    public Client Client { get; set; } = null!;

    public void MarkAsPaid()
    {
        PaidAt = DateTime.UtcNow;
        Status = InvoiceStatus.Paid;
    }

    public void MarkAsOverdue() => Status = InvoiceStatus.Overdue;
    public void Cancel() => Status = InvoiceStatus.Cancelled;
}
