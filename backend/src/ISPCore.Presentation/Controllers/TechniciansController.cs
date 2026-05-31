using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.Features.Technicians.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TechniciansController(IMediator mediator, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool? activeOnly)
    {
        var result = await mediator.Send(new GetTechniciansQuery(currentUser.CompanyId, activeOnly));
        return Ok(result);
    }
}
