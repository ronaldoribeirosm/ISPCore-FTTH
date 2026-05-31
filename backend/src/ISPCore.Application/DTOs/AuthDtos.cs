namespace ISPCore.Application.DTOs;

public record LoginDto(string Email, string Password);

public record TokenResponseDto(
    string AccessToken, string RefreshToken,
    DateTime ExpiresAt, UserInfoDto User
);

public record UserInfoDto(
    Guid Id, string Name, string Email, string Role, Guid CompanyId
);

public record RefreshTokenDto(string RefreshToken);

public record ForgotPasswordDto(string Email);

public record ResetPasswordDto(string Token, string NewPassword);

public record ChangePasswordDto(string CurrentPassword, string NewPassword);
