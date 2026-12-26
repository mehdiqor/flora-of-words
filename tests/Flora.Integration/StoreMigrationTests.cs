using Flora.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Flora.Integration;

public sealed class StoreMigrationTests
{
    [Fact]
    public async Task InitialMigrationPersistsSchemaAcrossHostRestart()
    {
        var directory = Directory.CreateTempSubdirectory("flora-store-");
        await using var poolKey = new SqliteConnection(StoreConnection.Create(directory.FullName));

        try
        {
            await using (var firstHost = new StoreTestHost(directory.FullName))
            {
                await using var scope = firstHost.Services.CreateAsyncScope();
                var store = scope.ServiceProvider.GetRequiredService<Store>();

                Assert.Contains(await store.Database.GetPendingMigrationsAsync(), IsInitialStore);
                Assert.False(File.Exists(poolKey.DataSource));
                await store.GetService<IMigrator>().MigrateAsync("InitialStore");
            }

            SqliteConnection.ClearPool(poolKey);
            await using var restartedHost = new StoreTestHost(directory.FullName);
            await using var restartedScope = restartedHost.Services.CreateAsyncScope();
            var restartedStore = restartedScope.ServiceProvider.GetRequiredService<Store>();

            Assert.Contains(await restartedStore.Database.GetAppliedMigrationsAsync(), IsInitialStore);
            await restartedStore.Database.OpenConnectionAsync();

            var connection = restartedStore.Database.GetDbConnection();
            await using var command = connection.CreateCommand();
            command.CommandText = "SELECT Revision FROM StoreSchema WHERE Id = 1";
            Assert.Equal(1L, await command.ExecuteScalarAsync());

            command.CommandText = "PRAGMA journal_mode";
            Assert.Equal("wal", await command.ExecuteScalarAsync());

            command.CommandText = "PRAGMA foreign_keys";
            Assert.Equal(1L, await command.ExecuteScalarAsync());
        }
        finally
        {
            SqliteConnection.ClearPool(poolKey);
            directory.Delete(recursive: true);
        }
    }

    private static bool IsInitialStore(string migration)
    {
        return migration.EndsWith("_InitialStore", StringComparison.Ordinal);
    }

    private sealed class StoreTestHost(string dataDirectory) : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureAppConfiguration((_, configuration) =>
            {
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["DataDirectory"] = dataDirectory
                });
            });
        }
    }
}