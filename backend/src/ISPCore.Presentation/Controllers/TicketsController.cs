using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/tickets")]
[Authorize]
public class TicketsController(ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? status, [FromQuery] string? priority,
        [FromQuery] string? category, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = db.Tickets
            .Include(t => t.Client)
            .Where(t => t.CompanyId == currentUser.CompanyId);

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<TicketStatus>(status, out var statusEnum))
            query = query.Where(t => t.Status == statusEnum);
        if (!string.IsNullOrEmpty(priority) && Enum.TryParse<TicketPriority>(priority, out var priorityEnum))
            query = query.Where(t => t.Priority == priorityEnum);
        if (!string.IsNullOrEmpty(category) && Enum.TryParse<TicketCategory>(category, out var categoryEnum))
            query = query.Where(t => t.Category == categoryEnum);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(t => t.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new TicketDto(t.Id, t.ClientId, t.Client.Name, t.Title, t.Category.ToString(), t.Priority.ToString(), t.Status.ToString(), t.CreatedAt, t.UpdatedAt))
            .ToListAsync();

        return Ok(new { items, total, page, pageSize });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTicketDto dto)
    {
        var ticket = new Domain.Entities.Ticket
        {
            CompanyId = currentUser.CompanyId,
            ClientId = dto.ClientId,
            ContractId = dto.ContractId,
            Title = dto.Title,
            Description = dto.Description,
            Category = Enum.Parse<Domain.Enums.TicketCategory>(dto.Category),
            Priority = Enum.Parse<Domain.Enums.TicketPriority>(dto.Priority),
            CreatedById = currentUser.UserId
        };
        db.Tickets.Add(ticket);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new { id = ticket.Id }, ticket.Id);
    }

    [HttpPost("{id}/transition")]
    public async Task<IActionResult> Transition(Guid id, [FromBody] TransitionTicketDto dto)
    {
        var ticket = await db.Tickets.Include(t => t.Logs).FirstOrDefaultAsync(t => t.Id == id && t.CompanyId == currentUser.CompanyId);
        if (ticket is null) return NotFound();

        ticket.Transition(Enum.Parse<Domain.Enums.TicketStatus>(dto.ToStatus), currentUser.UserId, dto.Comment);
        await db.SaveChangesAsync();
        return Ok();
    }
}
