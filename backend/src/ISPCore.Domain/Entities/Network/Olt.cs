namespace ISPCore.Domain.Entities.Network;

public class Olt : BaseEntity
{
    public Guid CompanyId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Manufacturer { get; set; }
    public string? Model { get; set; }
    public string IpAddress { get; set; } = string.Empty;
    public string? Rack { get; set; }
    public string? Slot { get; set; }
    public bool IsActive { get; set; } = true;

    public ICollection<Onu> Onus { get; set; } = [];
}
