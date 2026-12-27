using System.Net;
using Flora.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Flora.Integration;

public sealed class ReadinessTests
{
    [Fact]
    public async Task MissingStoreLeavesProcessLiveAndReadinessDoesNotCreateDatabase()
    {
        await using var host = new FoundationHost();
        using var client = host.CreateClient();

        using var live = await client.GetAsync("/health/live");
        using var ready = await client.GetAsync("/health/ready");

        Assert.Equal(HttpStatusCode.OK, live.StatusCode);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, ready.StatusCode);
        Assert.Equal("""{"status":"unavailable"}""", await ready.Content.ReadAsStringAsync());
        Assert.False(File.Exists(Path.Combine(host.DataDirectory, "flora.db")));
    }

    [Fact]
    public async Task PendingSchemaFailsReadinessWithoutChangingTables()
    {
        await using var host = new FoundationHost();
        await using var connection = new SqliteConnection(StoreConnection.Create(host.DataDirectory));
        await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText = "CREATE TABLE Sentinel (Value INTEGER NOT NULL); INSERT INTO Sentinel VALUES (42);";
        await command.ExecuteNonQueryAsync();
        using var client = host.CreateClient();

        using var ready = await client.GetAsync("/health/ready");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, ready.StatusCode);
        command.CommandText = "SELECT group_concat(name) FROM sqlite_master WHERE type = 'table'";
        Assert.Equal("Sentinel", await command.ExecuteScalarAsync());
        command.CommandText = "SELECT Value FROM Sentinel";
        Assert.Equal(42L, await command.ExecuteScalarAsync());
    }

    [Fact]
    public async Task ProductionReadinessUsesEncryptedKeysAndFailsWhenKeyDirectoryDisappears()
    {
        await using var host = new FoundationHost();
        host.ConfigureProduction();
        using var client = host.CreateClient();
        await using var scope = host.Services.CreateAsyncScope();
        var store = scope.ServiceProvider.GetRequiredService<Store>();
        await store.Database.MigrateAsync();

        using var ready = await client.GetAsync("/health/ready");

        Assert.Equal(HttpStatusCode.OK, ready.StatusCode);
        var keyFile = Assert.Single(Directory.GetFiles(host.KeyDirectory, "key-*.xml"));
        Assert.Contains("encryptedSecret", await File.ReadAllTextAsync(keyFile));
        File.Delete(keyFile);
        Directory.Delete(host.KeyDirectory);
        using var unavailable = await client.GetAsync("/health/ready");
        Assert.Equal(HttpStatusCode.ServiceUnavailable, unavailable.StatusCode);
    }
}