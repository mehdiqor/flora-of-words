using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Flora.Infrastructure.Persistence;

public sealed class Store(DbContextOptions<Store> options) : DbContext(options)
{
    public static async Task<bool> IsReadyAsync(string dataDirectory, CancellationToken cancellationToken)
    {
        var options = new DbContextOptionsBuilder<Store>()
            .UseSqlite(StoreConnection.Create(dataDirectory, readOnly: true))
            .Options;
        await using var store = new Store(options);

        try
        {
            await store.Database.OpenConnectionAsync(cancellationToken);
            var pending = await store.Database.GetPendingMigrationsAsync(cancellationToken);
            if (pending.Any())
            {
                return false;
            }

            var revision = await store.Database.SqlQueryRaw<int>(
                "SELECT Revision AS Value FROM StoreSchema WHERE Id = 1")
                .SingleOrDefaultAsync(cancellationToken);
            return revision > 0;
        }
        catch (SqliteException)
        {
            return false;
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new StoreSchemaConfiguration());
    }
}