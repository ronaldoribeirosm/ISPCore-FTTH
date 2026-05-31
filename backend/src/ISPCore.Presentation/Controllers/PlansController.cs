using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Application.Features.Plans.Commands;
using ISPCore.Application.Features.Plans.Queries;
using ISPCore.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlansController(IMediator mediator, ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool? activeOnly = true)
    {
        var result = await mediator.Send(new GetPlansQuery(currentUser.CompanyId, activeOnly));
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Administrator,Supervisor")]
    public async Task<IActionResult> Create([FromBody] CreatePlanDto dto)
    {
        var result = await mediator.Send(new CreatePlanCommand(currentUser.CompanyId, dto));
        return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
    }

    [HttpPatch("{id}/toggle")]
    public async Task<IActionResult> Toggle(Guid id)
    {
        var plan = await db.Plans.FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == currentUser.CompanyId);
        if (plan is null) return NotFound();
        plan.IsActive = !plan.IsActive;
        await db.SaveChangesAsync();
        return Ok(new { isActive = plan.IsActive });
    }

    [HttpPost("{id}/clone")]
    public async Task<IActionResult> Clone(Guid id)
    {
        var plan = await db.Plans.FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == currentUser.CompanyId);
        if (plan is null) return NotFound();
        var clone = new Plan
        {
            CompanyId = plan.CompanyId,
            Name = $"{plan.Name} (Cópia)",
            DownloadMbps = plan.DownloadMbps,
            UploadMbps = plan.UploadMbps,
            Price = plan.Price,
            LoyaltyMonths = plan.LoyaltyMonths,
            Description = plan.Description,
            IsActive = false
        };
        db.Plans.Add(clone);
        await db.SaveChangesAsync();
        return Ok(new PlanDto(clone.Id, clone.Name, clone.DownloadMbps, clone.UploadMbps, clone.Price, clone.LoyaltyMonths, clone.Description, clone.IsActive, clone.CreatedAt));
    }
}
