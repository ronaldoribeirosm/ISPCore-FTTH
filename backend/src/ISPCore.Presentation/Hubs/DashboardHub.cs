using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace ISPCore.Presentation.Hubs;

[Authorize]
public class DashboardHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var companyId = Context.User?.FindFirst("companyId")?.Value;
        if (!string.IsNullOrEmpty(companyId))
            await Groups.AddToGroupAsync(Context.ConnectionId, $"company-{companyId}");
        await base.OnConnectedAsync();
    }

    public static async Task SendDashboardUpdate(IHubContext<DashboardHub> hub, string companyId, object data)
        => await hub.Clients.Group($"company-{companyId}").SendAsync("DashboardUpdate", data);

    public static async Task SendNetworkAlert(IHubContext<DashboardHub> hub, string companyId, string message)
        => await hub.Clients.Group($"company-{companyId}").SendAsync("NetworkAlert", new { message, timestamp = DateTime.UtcNow });
}

[Authorize]
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.UserIdentifier;
        if (!string.IsNullOrEmpty(userId))
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user-{userId}");
        await base.OnConnectedAsync();
    }

    public static async Task SendNotification(IHubContext<NotificationHub> hub, string userId, object notification)
        => await hub.Clients.Group($"user-{userId}").SendAsync("Notification", notification);
}
