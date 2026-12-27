using Flora.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Flora.Integration;

public sealed class StoreMigrationTests
{
    [Fact]
    public async Task InitialMigrationPersistsSchemaAcrossHostRestart()
    {
        await using var host = new FoundationHost();
        await using var poolKey = new SqliteConnection(StoreConnection.Create(host.DataDirectory));

        try
        {
            await using (var firstHost = host.WithWebHostBuilder(_ => { }))
            {
                await using var scope = firstHost.Services.CreateAsyncScope();
                var store = scope.ServiceProvider.GetRequiredService<Store>();

                Assert.Contains(await store.Database.GetPendingMigrationsAsync(), IsInitialStore);
                Assert.False(File.Exists(poolKey.DataSource));
                await store.GetService<IMigrator>().MigrateAsync("InitialStore");
            }

            SqliteConnection.ClearPool(poolKey);
            await using var restartedScope = host.Services.CreateAsyncScope();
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
        }
    }

    private static bool IsInitialStore(string migration)
    {
        return migration.EndsWith("_InitialStore", StringComparison.Ordinal);
    }

}