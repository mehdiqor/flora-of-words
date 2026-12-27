using Flora.Api.Hosting;
using Microsoft.AspNetCore.Mvc;

namespace Flora.Api.Controllers;

[ApiController]
[Route("health")]
[ResponseCache(Location = ResponseCacheLocation.None, NoStore = true)]
public sealed class HealthController(FoundationReadiness readiness) : ControllerBase
{
    [HttpGet("live")]
    [EndpointSummary("Check process liveness")]
    [EndpointDescription("Returns the process status without checking dependencies.")]
    [ProducesResponseType<HealthStatus>(StatusCodes.Status200OK)]
    public ActionResult<HealthStatus> Live()
    {
        return Ok(new HealthStatus("live"));
    }

    [HttpGet("ready")]
    [EndpointSummary("Check host readiness")]
    [EndpointDescription("Checks the local store, current schema and key access without applying migrations.")]
    [ProducesResponseType<HealthStatus>(StatusCodes.Status200OK)]
    [ProducesResponseType<HealthStatus>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<HealthStatus>> ReadyAsync(CancellationToken cancellationToken)
    {
        return await readiness.IsReadyAsync(cancellationToken)
            ? Ok(new HealthStatus("ready"))
            : StatusCode(StatusCodes.Status503ServiceUnavailable, new HealthStatus("unavailable"));
    }
}

public sealed record HealthStatus(string Status);