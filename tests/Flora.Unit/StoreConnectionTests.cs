using Flora.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;
using Xunit;

namespace Flora.Unit;

public sealed class StoreConnectionTests
{
    [Fact]
    public void DataDirectoryIsTreatedAsALiteralPath()
    {
        var directory = Path.Combine(Path.GetTempPath(), "flora;mode=Memory");

        var connection = new SqliteConnectionStringBuilder(StoreConnection.Create(directory));

        Assert.Equal(Path.Combine(directory, "flora.db"), connection.DataSource);
    }

    [Fact]
    public void ConnectionEnforcesForeignKeysAndBoundsBusyWaits()
    {
        var connection = new SqliteConnectionStringBuilder(
            StoreConnection.Create(Path.GetTempPath()));

        Assert.True(connection.ForeignKeys);
        Assert.Equal(2, connection.DefaultTimeout);
    }

    [Fact]
    public void RelativeDataDirectoryIsRejected()
    {
        Assert.Throws<ArgumentException>(() => StoreConnection.Create("relative"));
    }
}