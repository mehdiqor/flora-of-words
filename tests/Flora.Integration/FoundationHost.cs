using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using Flora.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Configuration;

namespace Flora.Integration;

internal sealed class FoundationHost : WebApplicationFactory<Program>
{
    private readonly DirectoryInfo workspace = Directory.CreateTempSubdirectory("flora-host-");

    public FoundationHost()
    {
        foreach (var path in new[] { DataDirectory, KeyDirectory, Path.Combine(WebRoot, "assets") })
        {
            Directory.CreateDirectory(path);
        }

        File.WriteAllText(Path.Combine(WebRoot, "index.html"),
            """<!doctype html><html><head><script type="module" src="./assets/index-ABCD1234.js"></script></head><body>Flora</body></html>""");
        File.WriteAllText(Path.Combine(WebRoot, "assets", "index-ABCD1234.js"), "export {};");
        File.WriteAllText(Path.Combine(WebRoot, "assets", "private.db"), "private");
        File.WriteAllText(Path.Combine(WebRoot, "Flora.html"), "standalone");
    }

    public string DataDirectory => Path.Combine(workspace.FullName, "data");
    public string WebRoot => Path.Combine(workspace.FullName, "web");
    public string KeyDirectory => Path.Combine(workspace.FullName, "keys");
    public string Environment { get; set; } = "Development";
    public Dictionary<string, string?> Overrides { get; } = [];

    public void ConfigureProduction()
    {
        Environment = "Production";
        Overrides["PublicOrigin"] = "https://flora.example";
        Overrides["ApprovedHosts:0"] = "flora.example";
        var path = Path.Combine(workspace.FullName, "test.pfx");
        using var key = RSA.Create(2048);
        var request = new CertificateRequest("CN=Flora integration test", key,
            HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1);
        var now = DateTimeOffset.UtcNow;
        using var certificate = request.CreateSelfSigned(now.AddDays(-1), now.AddDays(1));
        File.WriteAllBytes(path, certificate.Export(X509ContentType.Pkcs12));
        Overrides["KeyRing:CertificatePath"] = path;
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment(Environment);
        builder.ConfigureAppConfiguration((_, configuration) =>
        {
            var settings = new Dictionary<string, string?>
            {
                ["PublicOrigin"] = "http://127.0.0.1",
                ["DataDirectory"] = DataDirectory,
                ["WebRootPath"] = WebRoot,
                ["KeyRing:Directory"] = KeyDirectory
            };
            foreach (var (key, value) in Overrides)
            {
                settings[key] = value;
            }

            configuration.AddInMemoryCollection(settings);
        });
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        using var poolKey = new SqliteConnection(StoreConnection.Create(DataDirectory));
        SqliteConnection.ClearPool(poolKey);
        workspace.Delete(recursive: true);
    }
}