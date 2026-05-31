using ISPCore.Domain.Entities.Auth;

namespace ISPCore.Domain.Entities.Operations;

public class Technician : BaseEntity
{
    public Guid CompanyId { get; set; }
    public Guid UserId { get; set; }
    public string Team { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Vehicle { get; set; }
    public bool IsActive { get; set; } = true;

    public User User { get; set; } = null!;
    public ICollection<WorkOrder> WorkOrders { get; set; } = [];
}
