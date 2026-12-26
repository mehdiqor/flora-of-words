using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace Flora.Integration;

public sealed class HostBootstrapTests
{
    [Fact]
    public async Task UnregisteredApiRouteReturnsNotFound()
    {
        await using var application = new WebApplicationFactory<Program>();
        using var client = application.CreateClient();

        using var response = await client.GetAsync("/api/v1/unknown");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}