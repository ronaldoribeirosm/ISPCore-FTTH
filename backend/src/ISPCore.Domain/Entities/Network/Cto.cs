using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities.Network;

public class Cto : BaseEntity
{
    public Guid CompanyId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Latitude { get; set; }
    public decimal Longitude { get; set; }
    public string? Address { get; set; }
    public int Capacity { get; set; } = 16;

    public ICollection<CtoPort> Ports { get; set; } = [];

    public int OccupiedPorts => Ports.Count(p => p.Status == CtoPortStatus.Occupied);
    public int FreePorts => Ports.Count(p => p.Status == CtoPortStatus.Free);
}

public class CtoPort : BaseEntity
{
    public Guid CtoId { get; set; }
    public int PortNumber { get; set; }
    public Guid? ContractId { get; set; }
    public CtoPortStatus Status { get; set; } = CtoPortStatus.Free;

    public Cto Cto { get; set; } = null!;
    public Contract? Contract { get; set; }
}
