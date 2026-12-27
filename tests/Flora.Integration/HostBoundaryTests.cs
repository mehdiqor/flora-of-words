using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Xunit;

namespace Flora.Integration;

public sealed class HostBoundaryTests
{
    [Theory]
    [InlineData("http://localhost/")]
    [InlineData("http://localhost/gift")]
    [InlineData("http://localhost?gift=1")]
    [InlineData("http://localhost#gift")]
    [InlineData("http://someone@localhost")]
    [InlineData("http://flora.example")]
    [InlineData("HTTP://localhost")]
    [InlineData("http://localhost:80")]
    public async Task DevelopmentRejectsNoncanonicalOrNonloopbackOrigins(string origin)
    {
        await using var host = new FoundationHost();
        host.Overrides["PublicOrigin"] = origin;

        Assert.Throws<OptionsValidationException>(() => host.CreateClient());
    }

    [Theory]
    [InlineData("http://flora.example", "flora.example", "Disabled")]
    [InlineData("https://flora.example", "other.example", "Disabled")]
    [InlineData("https://flora.example", "flora.example", "Fake")]
    public async Task ProductionRejectsHttpOriginUnapprovedHostOrFakeProvider(string origin, string approved, string provider)
    {
        await using var host = new FoundationHost();
        host.ConfigureProduction();
        host.Overrides["PublicOrigin"] = origin;
        host.Overrides["ApprovedHosts:0"] = approved;
        host.Overrides["Providers:Payment"] = provider;

        Assert.Throws<OptionsValidationException>(() => host.CreateClient());
    }

    [Theory]
    [InlineData(null)]
    [InlineData("certificate-does-not-exist.pfx")]
    public async Task ProductionRejectsUnavailableEncryptionCertificate(string? certificate)
    {
        await using var host = new FoundationHost();
        host.ConfigureProduction();
        host.Overrides["KeyRing:CertificatePath"] = certificate is null
            ? null : Path.Combine(host.KeyDirectory, certificate);

        Assert.Throws<OptionsValidationException>(() => host.CreateClient());
    }

    [Fact]
    public async Task DevelopmentRejectsMixedFakeAndLiveProviders()
    {
        await using var host = new FoundationHost();
        host.Overrides["Providers:Payment"] = "Fake";
        host.Overrides["Providers:Email"] = "Live";

        Assert.Throws<OptionsValidationException>(() => host.CreateClient());
    }

    [Fact]
    public async Task HostRejectsPrivateStorageInsideTheWebDirectory()
    {
        await using var host = new FoundationHost();
        host.Overrides["DataDirectory"] = Path.Combine(host.WebRoot, "data");

        Assert.Throws<OptionsValidationException>(() => host.CreateClient());
    }

    [Fact]
    public async Task IndexAndAssetsAreDisabledByDefault()
    {
        await using var host = new FoundationHost();
        using var client = host.CreateClient();

        using var index = await client.GetAsync("/");
        using var script = await client.GetAsync("/assets/index-ABCD1234.js");

        Assert.Equal(HttpStatusCode.NotFound, index.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, script.StatusCode);
    }

    [Fact]
    public async Task HostedIndexEnablesShopAndItsBuiltScriptIsServed()
    {
        await using var host = new FoundationHost();
        host.Overrides["PublicOrigin"] = "http://[::1]:5187";
        host.Overrides["Flags:Hosted"] = "true";
        using var client = host.CreateClient();

        using var page = await client.GetAsync("/");
        using var script = await client.GetAsync("/assets/index-ABCD1234.js");

        Assert.Equal(HttpStatusCode.OK, page.StatusCode);
        Assert.Contains("<meta name=\"flora-shop\" content=\"enabled\">", await page.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.OK, script.StatusCode);
        Assert.Equal("export {};", await script.Content.ReadAsStringAsync());
    }

    [Theory]
    [InlineData("/Flora.html")]
    [InlineData("/index.html")]
    [InlineData("/.env")]
    [InlineData("/AGENTS.md")]
    [InlineData("/appsettings.json")]
    [InlineData("/assets/private.db")]
    [InlineData("/keys/key.xml")]
    [InlineData("/data/flora.db")]
    public async Task HostedSiteRejectsFilesOutsideItsAssetContract(string path)
    {
        await using var host = new FoundationHost();
        host.Overrides["Flags:Hosted"] = "true";
        using var client = host.CreateClient();

        using var response = await client.GetAsync(path);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.DoesNotContain("private", await response.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task UnknownApiRouteReturnsJsonFaultEvenWithHostingEnabled()
    {
        await using var host = new FoundationHost();
        host.Overrides["Flags:Hosted"] = "true";
        using var client = host.CreateClient();

        using var response = await client.GetAsync("/api/v1/unknown");
        var fault = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("notFound", fault.GetProperty("key").GetString());
        Assert.False(string.IsNullOrWhiteSpace(fault.GetProperty("message").GetString()));
        Assert.False(string.IsNullOrWhiteSpace(fault.GetProperty("traceId").GetString()));
        Assert.Empty(fault.GetProperty("fieldNames").EnumerateArray());
    }

    [Fact]
    public async Task PersianLanguageChangesMessageAndPreservesFaultKey()
    {
        await using var host = new FoundationHost();
        using var client = host.CreateClient();
        client.DefaultRequestHeaders.AcceptLanguage.ParseAdd("fa");

        using var response = await client.GetAsync("/api/v1/unknown");
        var fault = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("notFound", fault.GetProperty("key").GetString());
        Assert.Equal("منبع درخواستی پیدا نشد.", fault.GetProperty("message").GetString());
    }

    [Fact]
    public async Task DisabledPurchaseRejectsDirectRequests()
    {
        await using var host = new FoundationHost();
        using var client = host.CreateClient();

        using var response = await client.PostAsJsonAsync("/api/v1/checkout", new { });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task OversizedApiBodyReturnsSafeFault()
    {
        await using var host = new FoundationHost();
        using var client = host.CreateClient();
        using var oversized = new ByteArrayContent(new byte[64 * 1024 + 1]);

        using var response = await client.PostAsync("/api/v1/checkout", oversized);
        var fault = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
        Assert.Equal("bodyTooLarge", fault.GetProperty("key").GetString());
    }

    [Theory]
    [InlineData("""{"bouquet":"one","extra":true}""")]
    [InlineData("""{"bouquet":"one","Bouquet":"two"}""")]
    public async Task ApiJsonRejectsUnknownAndDuplicateFields(string json)
    {
        await using var host = new FoundationHost();
        var settings = host.Services.GetRequiredService<IOptions<JsonOptions>>().Value;

        Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<SampleRequest>(json,
            settings.JsonSerializerOptions));
    }

    private sealed record SampleRequest(string Bouquet);
}