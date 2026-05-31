using MediatR;
using Microsoft.Extensions.Logging;

namespace ISPCore.Application.Common.Behaviors;

public class LoggingBehavior<TRequest, TResponse>(ILogger<LoggingBehavior<TRequest, TResponse>> logger)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        logger.LogInformation("ISPCore Request: {Name} {@Request}", requestName, request);

        var response = await next();

        logger.LogInformation("ISPCore Response: {Name}", requestName);
        return response;
    }
}
