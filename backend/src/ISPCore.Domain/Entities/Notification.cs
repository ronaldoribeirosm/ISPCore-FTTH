using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities;

public class Notification : BaseEntity
{
    public Guid CompanyId { get; set; }
    public Guid? UserId { get; set; }
    public string Type { get; set; } = string.Empty;
    public NotificationChannel Channel { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime? SentAt { get; set; }
}
