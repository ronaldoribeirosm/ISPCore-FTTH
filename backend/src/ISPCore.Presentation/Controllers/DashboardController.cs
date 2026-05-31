using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.Features.Dashboard.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController(IMediator mediator, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet("operational")]
    public async Task<IActionResult> GetOperational()
    {
        var result = await mediator.Send(new GetOperationalDashboardQuery(currentUser.CompanyId));
        return Ok(result);
    }

    [HttpGet("charts")]
    public async Task<IActionResult> GetCharts()
    {
        var result = await mediator.Send(new GetDashboardChartsQuery(currentUser.CompanyId));
        return Ok(result);
    }
}
