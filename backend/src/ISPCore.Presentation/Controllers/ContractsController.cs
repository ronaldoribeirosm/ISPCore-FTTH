using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Application.Features.Contracts.Commands;
using ISPCore.Application.Features.Contracts.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ContractsController(IMediator mediator, ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? clientId, [FromQuery] string? status, [FromQuery] string? clientName, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await mediator.Send(new GetContractsQuery(currentUser.CompanyId, clientId, status, clientName, page, pageSize));
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Administrator,Supervisor")]
    public async Task<IActionResult> Create([FromBody] CreateContractDto dto)
    {
        var result = await mediator.Send(new CreateContractCommand(dto));
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }

    [HttpPost("{id}/suspend")]
    public async Task<IActionResult> Suspend(Guid id)
    {
        var contract = await db.Contracts
            .Include(c => c.Client)
            .FirstOrDefaultAsync(c => c.Id == id && c.Client.CompanyId == currentUser.CompanyId);
        if (contract is null) return NotFound();
        contract.Suspend();
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id}/reactivate")]
    public async Task<IActionResult> Reactivate(Guid id)
    {
        var contract = await db.Contracts
            .Include(c => c.Client)
            .FirstOrDefaultAsync(c => c.Id == id && c.Client.CompanyId == currentUser.CompanyId);
        if (contract is null) return NotFound();
        contract.Reactivate();
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id}/cancel")]
    public async Task<IActionResult> Cancel(Guid id)
    {
        var contract = await db.Contracts
            .Include(c => c.Client)
            .FirstOrDefaultAsync(c => c.Id == id && c.Client.CompanyId == currentUser.CompanyId);
        if (contract is null) return NotFound();
        contract.Cancel();
        await db.SaveChangesAsync();
        return Ok();
    }
}
