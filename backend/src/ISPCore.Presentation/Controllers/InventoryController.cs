using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities.Inventory;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/inventory")]
[Authorize]
public class InventoryController(ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetProducts()
    {
        var items = await db.InventoryProducts
            .Where(p => p.CompanyId == currentUser.CompanyId)
            .OrderBy(p => p.Name)
            .Select(p => new InventoryProductDto(p.Id, p.Name, p.Type, p.Unit, p.MinStock, p.CurrentStock, p.CurrentStock <= p.MinStock))
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] CreateInventoryProductDto dto)
    {
        var product = new InventoryProduct
        {
            CompanyId = currentUser.CompanyId,
            Name = dto.Name,
            Type = dto.Type,
            Unit = dto.Unit,
            MinStock = dto.MinStock,
            CurrentStock = dto.InitialStock
        };
        db.InventoryProducts.Add(product);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetProducts), new { id = product.Id },
            new InventoryProductDto(product.Id, product.Name, product.Type, product.Unit, product.MinStock, product.CurrentStock, product.CurrentStock <= product.MinStock));
    }

    [HttpGet("movements")]
    public async Task<IActionResult> GetMovements([FromQuery] Guid? productId)
    {
        var query = db.InventoryMovements
            .Include(m => m.Product)
            .Where(m => m.Product.CompanyId == currentUser.CompanyId);

        if (productId.HasValue)
            query = query.Where(m => m.ProductId == productId);

        var items = await query
            .OrderByDescending(m => m.CreatedAt)
            .Take(100)
            .Select(m => new InventoryMovementDto(m.Id, m.ProductId, m.Product.Name, m.Type, m.Quantity, m.Notes, m.CreatedAt))
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("movements")]
    public async Task<IActionResult> CreateMovement([FromBody] CreateInventoryMovementDto dto)
    {
        var product = await db.InventoryProducts.FirstOrDefaultAsync(p => p.Id == dto.ProductId && p.CompanyId == currentUser.CompanyId);
        if (product is null) return NotFound();

        if (dto.Type == "Out" && product.CurrentStock < dto.Quantity)
            return BadRequest(new { error = "Estoque insuficiente." });

        product.CurrentStock += dto.Type == "In" ? dto.Quantity : -dto.Quantity;

        var movement = new InventoryMovement
        {
            ProductId = dto.ProductId,
            Type = dto.Type,
            Quantity = dto.Quantity,
            Notes = dto.Notes,
            UserId = currentUser.UserId
        };
        db.InventoryMovements.Add(movement);
        await db.SaveChangesAsync();
        return Ok(new InventoryMovementDto(movement.Id, movement.ProductId, product.Name, movement.Type, movement.Quantity, movement.Notes, movement.CreatedAt));
    }
}
