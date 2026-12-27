using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;

namespace Flora.Integration;

public sealed class OpenApiTests
{
    [Fact]
    public async Task DevelopmentEndpointMetadataIncludesDescriptionsAndResponses()
    {
        await using var host = new FoundationHost();
        using var client = host.CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>("/openapi/v1.json");

        var paths = document.GetProperty("paths");
        var pathList = paths.EnumerateObject().ToArray();
        Assert.NotEmpty(pathList);
        foreach (var path in pathList)
        {
            foreach (var operation in path.Value.EnumerateObject())
            {
                Assert.False(string.IsNullOrWhiteSpace(operation.Value.GetProperty("summary").GetString()));
                Assert.False(string.IsNullOrWhiteSpace(operation.Value.GetProperty("description").GetString()));
                Assert.NotEmpty(operation.Value.GetProperty("responses").EnumerateObject());
            }
        }

        var readinessResponses = paths.GetProperty("/health/ready").GetProperty("get").GetProperty("responses");
        Assert.True(readinessResponses.TryGetProperty("200", out _));
        Assert.True(readinessResponses.TryGetProperty("503", out _));
    }

    [Fact]
    public async Task OpenApiDocumentIsUnavailableInProduction()
    {
        await using var host = new FoundationHost();
        host.ConfigureProduction();
        using var client = host.CreateClient();

        using var response = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}