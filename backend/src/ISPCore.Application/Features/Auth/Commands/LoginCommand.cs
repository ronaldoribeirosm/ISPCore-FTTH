using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Shared.Result;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Auth.Commands;

public record LoginCommand(string Email, string Password) : IRequest<Result<TokenResponseDto>>;

public class LoginCommandHandler(IAppDbContext db, IJwtService jwt) : IRequestHandler<LoginCommand, Result<TokenResponseDto>>
{
    public async Task<Result<TokenResponseDto>> Handle(LoginCommand request, CancellationToken ct)
    {
        var user = await db.Users
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.Email == request.Email, ct);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Result<TokenResponseDto>.Failure("Credenciais inválidas.");

        if (!user.IsActive)
            return Result<TokenResponseDto>.Failure("Usuário inativo.");

        var accessToken = jwt.GenerateAccessToken(user);
        var refreshTokenStr = jwt.GenerateRefreshToken();

        var refreshToken = new Domain.Entities.Auth.RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenStr,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        db.RefreshTokens.Add(refreshToken);
        user.LastLogin = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Result<TokenResponseDto>.Success(new TokenResponseDto(
            accessToken, refreshTokenStr, DateTime.UtcNow.AddMinutes(15),
            new UserInfoDto(user.Id, user.Name, user.Email, user.Role.ToString(), user.CompanyId)
        ));
    }
}
