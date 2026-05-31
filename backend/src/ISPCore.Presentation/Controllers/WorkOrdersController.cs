using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Application.Features.WorkOrders.Commands;
using ISPCore.Application.Features.WorkOrders.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WorkOrdersController(IMediator mediator, ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] string? type, [FromQuery] Guid? technicianId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await mediator.Send(new GetWorkOrdersQuery(currentUser.CompanyId, status, type, technicianId, page, pageSize));
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWorkOrderDto dto)
    {
        var result = await mediator.Send(new CreateWorkOrderCommand(currentUser.CompanyId, dto));
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }

    [HttpPost("{id}/checkin")]
    public async Task<IActionResult> Checkin(Guid id, [FromBody] CheckinDto dto)
    {
        var wo = await db.WorkOrders.FirstOrDefaultAsync(w => w.Id == id && w.CompanyId == currentUser.CompanyId);
        if (wo is null) return NotFound();
        wo.Checkin(dto.Latitude, dto.Longitude);
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id}/checkout")]
    public async Task<IActionResult> Checkout(Guid id)
    {
        var wo = await db.WorkOrders.FirstOrDefaultAsync(w => w.Id == id && w.CompanyId == currentUser.CompanyId);
        if (wo is null) return NotFound();
        wo.Checkout();
        await db.SaveChangesAsync();
        return Ok();
    }
}
