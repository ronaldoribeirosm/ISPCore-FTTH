using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities.Network;

public class Onu : BaseEntity
{
    public Guid OltId { get; set; }
    public string Serial { get; set; } = string.Empty;
    public string? MacAddress { get; set; }
    public OnuStatus Status { get; set; } = OnuStatus.Offline;

    public Olt Olt { get; set; } = null!;
    public Contract? Contract { get; set; }
}
