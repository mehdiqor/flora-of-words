using Microsoft.EntityFrameworkCore;

namespace Flora.Infrastructure.Persistence;

public sealed class Store(DbContextOptions<Store> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new StoreSchemaConfiguration());
    }
}