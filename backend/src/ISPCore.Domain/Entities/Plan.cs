namespace ISPCore.Domain.Entities;

public class Plan : BaseEntity
{
    public Guid CompanyId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int DownloadMbps { get; set; }
    public int UploadMbps { get; set; }
    public decimal Price { get; set; }
    public int LoyaltyMonths { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;

    public ICollection<Contract> Contracts { get; set; } = [];
}
