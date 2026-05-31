using ISPCore.Domain.Enums;

namespace ISPCore.Domain.Entities.Auth;

public class User : SoftDeleteEntity
{
    public Guid CompanyId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime? LastLogin { get; set; }

    public Company Company { get; set; } = null!;
    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}
