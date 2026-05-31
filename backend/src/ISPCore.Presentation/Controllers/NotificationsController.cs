using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController(ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool unreadOnly = false)
    {
        var query = db.Notifications
            .Where(n => n.CompanyId == currentUser.CompanyId
                     && (n.UserId == null || n.UserId == currentUser.UserId));

        if (unreadOnly) query = query.Where(n => !n.IsRead);

        var items = await query
            .OrderByDescending(n => n.CreatedAt)
            .Take(50)
            .Select(n => new NotificationDto(n.Id, n.Type, n.Channel.ToString(), n.Title, n.Message, n.IsRead, n.CreatedAt))
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> UnreadCount()
    {
        var count = await db.Notifications
            .CountAsync(n => n.CompanyId == currentUser.CompanyId
                          && (n.UserId == null || n.UserId == currentUser.UserId)
                          && !n.IsRead);
        return Ok(new { count });
    }

    [HttpPost("{id}/read")]
    public async Task<IActionResult> MarkRead(Guid id)
    {
        var notification = await db.Notifications
            .FirstOrDefaultAsync(n => n.Id == id && n.CompanyId == currentUser.CompanyId);
        if (notification is null) return NotFound();
        notification.IsRead = true;
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        var notifications = await db.Notifications
            .Where(n => n.CompanyId == currentUser.CompanyId
                     && (n.UserId == null || n.UserId == currentUser.UserId)
                     && !n.IsRead)
            .ToListAsync();
        foreach (var n in notifications) n.IsRead = true;
        await db.SaveChangesAsync();
        return Ok(new { marked = notifications.Count });
    }
}
