using Microsoft.Data.Sqlite;

namespace Flora.Infrastructure.Persistence;

public static class StoreConnection
{
    public static string Create(string dataDirectory)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dataDirectory);
        if (!Path.IsPathFullyQualified(dataDirectory))
        {
            throw new ArgumentException("DataDirectory must be an absolute path.", nameof(dataDirectory));
        }

        var connection = new SqliteConnectionStringBuilder
        {
            DataSource = Path.Combine(dataDirectory, "flora.db"),
            ForeignKeys = true,
            DefaultTimeout = 2
        };

        return connection.ConnectionString;
    }
}