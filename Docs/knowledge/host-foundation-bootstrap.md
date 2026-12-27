# Host foundation bootstrap

[Work order 02](../Action_Plans/02-serviceFoundation-implemented.md) introduced [Flora.slnx](../../Flora.slnx) with .NET 10.0.400, checked-in NuGet lockfiles and solution boundaries for the API, core and infrastructure. The bootstrap composed ASP.NET Core, OpenAPI services, the system clock and the SQLite store. The [hosting guide](../HOSTING.md) describes the host and readiness added after that checkpoint.

## Store behavior

`DataDirectory` is an absolute path used by the store to locate `flora.db`. The [connection builder](../../api/Flora.Infrastructure/Persistence/StoreConnection.cs) treats that path as a literal value, enables foreign keys and sets a two-second command timeout. EF Core enables WAL when creating the SQLite file. SQLite stores its WAL beside the database, so one writer deployment needs a persistent local directory for both. The initial migration inserts one schema marker with revision 1. The host resolves store configuration on demand. Apply migrations with the pinned CLI to a verified target before serving traffic.

## Verification

- `dotnet restore Flora.slnx --locked-mode` restored all five project lockfiles. `dotnet build Flora.slnx -c Release --no-restore -warnaserror` passed with zero warnings.
- `dotnet tool restore` installed EF Core CLI 10.0.11. `dotnet ef migrations add InitialStore` generated the migration and snapshot. `Up` creates the marker table and inserts its row. `Down` drops that table. There is no earlier schema to upgrade from in this increment.
- `dotnet ef database update` created a disposable SQLite database. A second execution found no pending migrations. `dotnet ef migrations has-pending-model-changes` found no model changes.
- `dotnet test Flora.slnx -c Release --no-build` passed three unit and two integration tests. The [migration test](../../tests/Flora.Integration/StoreMigrationTests.cs) verifies that checking pending migrations leaves the database absent, the initial marker survives a new host and connection pool, and both WAL and foreign-key enforcement are active.

## Hosted boundary

The host serves the Vite index through a dedicated handler and only accepts built JavaScript, CSS and font filenames in its assets route. This lets the shop marker be injected at the root while the static and standalone builds retain the original behavior. A general static-file middleware or SPA fallback would also widen the set of paths handled by this service.

Readiness opens SQLite in read-only mode and validates pending migrations and the schema marker before probing the key ring. The host can report liveness with an absent store. Checking readiness when a migration is pending leaves both existing tables and their contents intact. The production key ring uses ASP.NET Core Data Protection with a configured RSA certificate, and a synthetic certificate integration test verifies encrypted persisted keys and the response to missing key storage.

Repeat `node tests/hosted.mjs <output-file>` after changing configuration, readiness, or hosted asset rules. The script runs explicit migrations against a disposable store, starts a new host process with the same store and keys, checks the built editor in Chromium and exports OpenAPI. The [host workflow](../../.github/workflows/host-foundation.yml) runs it without production credentials.

The host workflow pins Ubuntu 24.04 because Playwright 1.55.1 supports that runner. When `ubuntu-latest` moved to Ubuntu 26.04, dependency installation stopped before the browser tests ran. Review the runner pin when upgrading Playwright.

The host test structure follows [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0). The persistence provider is [EF Core SQLite](https://learn.microsoft.com/en-us/ef/core/providers/sqlite/).