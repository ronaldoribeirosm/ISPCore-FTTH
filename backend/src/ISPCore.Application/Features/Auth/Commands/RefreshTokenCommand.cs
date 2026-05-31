using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Shared.Result;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Features.Auth.Commands;

public record RefreshTokenCommand(string Token) : IRequest<Result<TokenResponseDto>>;

public class RefreshTokenCommandHandler(IAppDbContext db, IJwtService jwt)
    : IRequestHandler<RefreshTokenCommand, Result<TokenResponseDto>>
{
    public async Task<Result<TokenResponseDto>> Handle(RefreshTokenCommand request, CancellationToken ct)
    {
        var token = await db.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Token == request.Token, ct);

        if (token is null || !token.IsActive)
            return Result<TokenResponseDto>.Failure("Token inválido ou expirado.");

        token.RevokedAt = DateTime.UtcNow;

        var newRefreshToken = new Domain.Entities.Auth.RefreshToken
        {
            UserId = token.UserId,
            Token = jwt.GenerateRefreshToken(),
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        db.RefreshTokens.Add(newRefreshToken);
        await db.SaveChangesAsync(ct);

        var accessToken = jwt.GenerateAccessToken(token.User);
        return Result<TokenResponseDto>.Success(new TokenResponseDto(
            accessToken, newRefreshToken.Token, DateTime.UtcNow.AddMinutes(15),
            new UserInfoDto(token.User.Id, token.User.Name, token.User.Email, token.User.Role.ToString(), token.User.CompanyId)
        ));
    }
}
