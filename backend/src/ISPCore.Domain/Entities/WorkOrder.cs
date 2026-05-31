using ISPCore.Domain.Enums;
using ISPCore.Domain.Entities.Operations;

namespace ISPCore.Domain.Entities;

public class WorkOrder : BaseEntity
{
    public Guid CompanyId { get; set; }
    public Guid? TicketId { get; set; }
    public Guid ClientId { get; set; }
    public Guid? TechnicianId { get; set; }
    public WorkOrderType Type { get; set; }
    public WorkOrderStatus Status { get; set; } = WorkOrderStatus.Pending;
    public DateOnly? ScheduledDate { get; set; }
    public TimeOnly? ScheduledTime { get; set; }
    public DateTime? CheckinAt { get; set; }
    public DateTime? CheckoutAt { get; set; }
    public decimal? CheckinLatitude { get; set; }
    public decimal? CheckinLongitude { get; set; }
    public string? Observations { get; set; }
    public string? SignatureUrl { get; set; }

    public Client Client { get; set; } = null!;
    public Ticket? Ticket { get; set; }
    public Technician? Technician { get; set; }
    public ICollection<WorkOrderPhoto> Photos { get; set; } = [];

    public void Checkin(decimal lat, decimal lng)
    {
        CheckinAt = DateTime.UtcNow;
        CheckinLatitude = lat;
        CheckinLongitude = lng;
        Status = WorkOrderStatus.InProgress;
    }

    public void Checkout()
    {
        CheckoutAt = DateTime.UtcNow;
        Status = WorkOrderStatus.Completed;
    }
}

public class WorkOrderPhoto : BaseEntity
{
    public Guid WorkOrderId { get; set; }
    public string Url { get; set; } = string.Empty;
    public string? Caption { get; set; }

    public WorkOrder WorkOrder { get; set; } = null!;
}
