using Flora.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Flora.Api.Hosting;

internal sealed class StoreDesignFactory : IDesignTimeDbContextFactory<Store>
{
    public Store CreateDbContext(string[] args)
    {
        using var configuration = new ConfigurationManager();
        configuration.AddEnvironmentVariables().AddCommandLine(args);
        var directory = configuration["DataDirectory"]
            ?? throw new InvalidOperationException("DataDirectory must be configured for migrations.");

        var options = new DbContextOptionsBuilder<Store>()
            .UseSqlite(StoreConnection.Create(directory))
            .Options;
        return new Store(options);
    }
}