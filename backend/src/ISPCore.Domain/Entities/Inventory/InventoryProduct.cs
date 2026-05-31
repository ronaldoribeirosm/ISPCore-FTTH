namespace ISPCore.Domain.Entities.Inventory;

public class InventoryProduct : BaseEntity
{
    public Guid CompanyId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Unit { get; set; } = "unit";
    public int MinStock { get; set; }
    public int CurrentStock { get; set; }

    public ICollection<InventoryMovement> Movements { get; set; } = [];

    public bool IsLowStock => CurrentStock <= MinStock;
}

public class InventoryMovement : BaseEntity
{
    public Guid ProductId { get; set; }
    public string Type { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public Guid? ReferenceId { get; set; }
    public string? ReferenceType { get; set; }
    public string? Notes { get; set; }
    public Guid UserId { get; set; }

    public InventoryProduct Product { get; set; } = null!;
}
