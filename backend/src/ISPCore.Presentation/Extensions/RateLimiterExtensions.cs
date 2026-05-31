using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

namespace ISPCore.Presentation.Extensions;

public static class RateLimiterExtensions
{
    public static void AddRateLimiterExtensions(this RateLimiterOptions options)
    {
        options.AddFixedWindowLimiter("auth", opt =>
        {
            opt.PermitLimit = 5;
            opt.Window = TimeSpan.FromMinutes(1);
            opt.QueueLimit = 0;
        });

        options.AddSlidingWindowLimiter("api", opt =>
        {
            opt.PermitLimit = 120;
            opt.Window = TimeSpan.FromMinutes(1);
            opt.SegmentsPerWindow = 6;
        });

        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    }
}
