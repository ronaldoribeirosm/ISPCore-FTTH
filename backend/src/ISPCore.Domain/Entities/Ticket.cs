using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities;

public class Ticket : BaseEntity
{
    public Guid CompanyId { get; set; }
    public Guid ClientId { get; set; }
    public Guid? ContractId { get; set; }
    public Guid CreatedById { get; set; }
    public Guid? AssignedToId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public TicketCategory Category { get; set; }
    public TicketPriority Priority { get; set; } = TicketPriority.Medium;
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public DateTime? ResolvedAt { get; set; }

    public Client Client { get; set; } = null!;
    public Contract? Contract { get; set; }
    public ICollection<TicketLog> Logs { get; set; } = [];
    public ICollection<WorkOrder> WorkOrders { get; set; } = [];

    public void Transition(TicketStatus newStatus, Guid userId, string? comment = null)
    {
        Logs.Add(new TicketLog
        {
            TicketId = Id,
            UserId = userId,
            FromStatus = Status,
            ToStatus = newStatus,
            Comment = comment
        });
        Status = newStatus;
        if (newStatus == TicketStatus.Resolved) ResolvedAt = DateTime.UtcNow;
    }
}

public class TicketLog : BaseEntity
{
    public Guid TicketId { get; set; }
    public Guid UserId { get; set; }
    public TicketStatus? FromStatus { get; set; }
    public TicketStatus ToStatus { get; set; }
    public string? Comment { get; set; }

    public Ticket Ticket { get; set; } = null!;
}
