using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities.Network;

public class Splitter : BaseEntity
{
    public Guid CompanyId { get; set; }
    public SplitterType Type { get; set; }
    public int Capacity { get; set; }
    public string? Location { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
}
