namespace ISPCore.Domain.Entities.Network;

public class FiberCable : BaseEntity
{
    public Guid CompanyId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string? Type { get; set; }
    public int FiberCount { get; set; }
    public string? Origin { get; set; }
    public string? Destination { get; set; }
    public decimal? OriginLatitude { get; set; }
    public decimal? OriginLongitude { get; set; }
    public decimal? DestinationLatitude { get; set; }
    public decimal? DestinationLongitude { get; set; }
}
