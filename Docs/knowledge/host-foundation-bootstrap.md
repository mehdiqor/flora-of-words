# Host foundation bootstrap

[Work order 02](../Action_Plans/02-serviceFoundation-notStarted.md) introduces [Flora.slnx](../../Flora.slnx) with .NET 10.0.400, checked-in NuGet lockfiles and solution boundaries for the API, core and infrastructure. The [application entry point](../../api/Flora.Api/Program.cs) composes ASP.NET Core, OpenAPI services, the system clock and the SQLite store. It serves no endpoints at this checkpoint.

## Store behavior

`DataDirectory` is an absolute path used by the store to locate `flora.db`. The [connection builder](../../api/Flora.Infrastructure/Persistence/StoreConnection.cs) treats that path as a literal value, enables foreign keys and sets a two-second command timeout. EF Core enables WAL when creating the SQLite file. SQLite stores its WAL beside the database, so one writer deployment needs a persistent local directory for both. The initial migration inserts one schema marker with revision 1. The host resolves store configuration on demand. Apply migrations with the pinned CLI to a verified target before serving traffic.

## Verification

- `dotnet restore Flora.slnx --locked-mode` restored all five project lockfiles. `dotnet build Flora.slnx -c Release --no-restore -warnaserror` passed with zero warnings.
- `dotnet tool restore` installed EF Core CLI 10.0.11. `dotnet ef migrations add InitialStore` generated the migration and snapshot. `Up` creates the marker table and inserts its row. `Down` drops that table. There is no earlier schema to upgrade from in this increment.
- `dotnet ef database update` created a disposable SQLite database. A second execution found no pending migrations. `dotnet ef migrations has-pending-model-changes` found no model changes.
- `dotnet test Flora.slnx -c Release --no-build` passed three unit and two integration tests. The [migration test](../../tests/Flora.Integration/StoreMigrationTests.cs) verifies that checking pending migrations leaves the database absent, the initial marker survives a new host and connection pool, and both WAL and foreign-key enforcement are active.

## Next boundary

Verify at most one writer on a persistent local volume before deployment. Add host and static-file validation before making the working directory configurable for serving web assets. The next increment must prove pending schema fails readiness without mutating the store. Health endpoints, the hosted index, checkout flags and the JSON fault contract remain pending.

The host test structure follows [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0). The persistence provider is [EF Core SQLite](https://learn.microsoft.com/en-us/ef/core/providers/sqlite/).