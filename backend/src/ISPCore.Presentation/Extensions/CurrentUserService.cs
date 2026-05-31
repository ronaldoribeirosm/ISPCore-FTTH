using ISPCore.Application.Common.Interfaces;
using System.Security.Claims;

namespace ISPCore.Presentation.Extensions;

public class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

    public Guid UserId => Guid.Parse(User?.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User?.FindFirstValue("sub") ?? Guid.Empty.ToString());

    public Guid CompanyId => Guid.Parse(User?.FindFirstValue("companyId") ?? Guid.Empty.ToString());

    public string Email => User?.FindFirstValue(ClaimTypes.Email)
        ?? User?.FindFirstValue("email") ?? string.Empty;

    public string Role => User?.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

    public bool IsAuthenticated => User?.Identity?.IsAuthenticated ?? false;
}
