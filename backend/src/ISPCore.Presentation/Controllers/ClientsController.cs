using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Application.Features.Clients.Commands;
using ISPCore.Application.Features.Clients.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/clients")]
[Authorize]
public class ClientsController(IMediator mediator, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? name, [FromQuery] string? document,
        [FromQuery] string? status, [FromQuery] string? city,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await mediator.Send(new GetClientsQuery(
            currentUser.CompanyId, name, document, status, city, page, pageSize));
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateClientDto dto)
    {
        var result = await mediator.Send(new CreateClientCommand(currentUser.CompanyId, dto));
        return result.IsSuccess ? CreatedAtAction(nameof(GetAll), new { id = result.Value }, result.Value)
            : BadRequest(new { error = result.Error });
    }
}
