using Flora.Api.Contracts;

namespace Flora.Api.Framework;

internal sealed class SafeErrorsMiddleware(RequestDelegate next, ILogger<SafeErrorsMiddleware> logger)
{
    public const int RequestBodyLimit = 64 * 1024;

    public async Task InvokeAsync(HttpContext context)
    {
        var isApi = context.Request.Path.StartsWithSegments("/api/v1");
        try
        {
            if (isApi && context.Request.ContentLength > RequestBodyLimit)
            {
                context.Response.StatusCode = StatusCodes.Status413PayloadTooLarge;
            }
            else
            {
                await next(context);
            }
        }
        catch (BadHttpRequestException exception) when (!context.Response.HasStarted)
        {
            context.Response.Clear();
            context.Response.StatusCode = exception.StatusCode;
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            return;
        }
        catch (Exception)
        {
            logger.LogError("Request failed with trace {TraceId}", context.TraceIdentifier);
            if (context.Response.HasStarted)
            {
                context.Abort();
                return;
            }

            context.Response.Clear();
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        }

        var response = context.Response;
        if (isApi && !response.HasStarted && response.StatusCode >= 400 &&
            response.ContentType is null && response.ContentLength is null or 0)
        {
            response.ContentLength = null;
            await response.WriteAsJsonAsync(ApiFault.Create(context, response.StatusCode), context.RequestAborted);
        }
    }
}