# 02 — Host and persistence boundaries

## Objective

Create a reproducible .NET 10 modular monolith serving the hosted build and a versioned API.

## Scope

Requires 01. Limit work to infrastructure, health, test harness and disabled features. No business endpoints.

## Affected Areas

Flora.slnx, api/Flora.Api, api/Flora.Core, api/Flora.Infrastructure, tests/Flora.Unit, tests/Flora.Integration, .config/dotnet-tools.json, .gitignore, README.md.

## Implementation Steps

1. Create a solution and projects using a pinned supported .NET 10 SDK. Core holds domain and use cases by module. Infrastructure implements Core interfaces for persistence, clock, encryption, provider clients and queue. Api owns controllers, filters and composition. References flow from Api to Infrastructure and Core, Infrastructure to Core. Use xUnit and WebApplicationFactory. Pin compatible EF Core, SQLite, Design, OpenAPI and FluentValidation packages. Record lockfiles. Exclude bin, obj, database, WAL, environment files, certificates, key rings and local backups.

2. Configure one SQLite writer deployment with WAL, foreign keys, short bounded lock timeout and a durable local volume. Use explicit transactions and revision concurrency checks. Keep data outside web root. Use DateTimeOffset at boundaries and UTC integer milliseconds in storage, ISO 8601 with Z in responses. Use injected TimeProvider. Never compare local wall times in SQL. Store monetary values as checked 64-bit integer toman.

3. Create Store and schema history. Install a matching local dotnet-ef tool. For each schema step run dotnet tool restore, dotnet ef migrations add <Name> --project api/Flora.Infrastructure --startup-project api/Flora.Api, inspect Up and Down, then dotnet ef database update --project api/Flora.Infrastructure --startup-project api/Flora.Api against a named disposable database. Use InitialStore for a minimal durable schema version marker. Test upgrades from the previous migration with seeded rows. Never mix EnsureCreated with migrations or auto-migrate live traffic.

4. Require PublicOrigin as a canonical origin with no path, query, credentials or trailing slash. Production requires HTTPS and approved hosts. Development uses loopback only. Serve only dist/assets and a hosted index at /. Inject a flora-shop enabled meta marker in the hosted response only. Do not serve repository root, raw HTML prototypes, configuration, Flora.html or the data directory. Keep /api/v1 errors JSON, including unknown actions. Expose /health/live and /health/ready without internals. Readiness checks database, schema and key access.

5. Define typed configuration for DataDirectory, WebRootPath, PublicOrigin, KeyRing, certificate source and flags for Hosted, Paid, Special, RelayEmail, RelaySms, Packs, Memberships, Social, Voice, Partners. Default feature flags off. Development may explicitly select fake adapters. Reject fake adapters outside loopback Development and mixed fake/live configuration. A disabled purchase route must refuse direct requests. Removing sales must preserve paid reads, verification, receipts, reversals and revocation.

6. Use /api/v1 throughout remaining plans unless explicitly labeled public page. Return camelCase JSON and a stable fault containing key, localized message, traceId and safe field names. Map invalid requests to 400, missing session 401, forbidden 403, unavailable object 404, stale state 409, locked time 423, oversized 413, rate limit 429 and dependency outage 503. Default body limit 64 KiB. No stack traces, raw exceptions, query/body logs or model values. Validate unknown fields and reject duplicate security-sensitive keys.

7. Add CI jobs for locked restore, clean migrations, restart, tests and npm build. Keep APK workflow and standalone asset inlining unchanged. Export development OpenAPI and add a contract test for missing endpoint metadata.

## Acceptance Criteria

- [x] A clean database migrates and survives restart. A pending migration fails readiness without altering tables.
- [x] Only the hosted index enables commerce. API 404 responses never contain the SPA. A request to a database, key, .env or repository file returns no data.
- [x] Production with test payment, HTTP origin or unavailable encryption material fails closed. CI has no production secrets.
- [x] Run the applicable verification commands in plan 01. Builds finish with zero warnings, all relevant tests pass and the diff stays within scope.

## Checkpoint

- `dotnet restore Flora.slnx --locked-mode`, `dotnet build Flora.slnx -c Release --no-restore -warnaserror` and `dotnet test Flora.slnx -c Release --no-build` passed with a warning-free build and 40 tests. The integration tests cover the origin and file boundaries, localized API fault shape, strict JSON options, encrypted key storage, read-only readiness and OpenAPI metadata.
- `npm test` and `npm run build` passed with 16 tests and a warning-free build. `smoke.mjs`, `experience.mjs`, `studio.mjs` and `legacy-gift.mjs` passed against Vite and the standalone build.
- `node tests/hosted.mjs` passed against the built site. It verified a clean migration, repeat execution, process restart, hosted smoke and gift tests, and development OpenAPI export. The [host workflow](../../.github/workflows/host-foundation.yml) runs those checks without production credentials.
- The [Compose deployment](../../compose.hosted.yaml) passed configuration and a disposable build, startup and restart with the same store and key bind mounts. Both the local process and the container were verified with disposable data. Native Android execution and a production deployment are separate from these checks.
- See the [foundation checkpoint](../knowledge/host-foundation-bootstrap.md) and [host configuration guide](../HOSTING.md). The next eligible work order is [03 — Guest identity, ownership and abuse controls](03-guestSecurity-notStarted.md).

## Notes / Risks

Single-node SQLite is an explicit pilot boundary. Do not run competing replicas on a shared filesystem. Before scaling, plan a separate database migration, concurrency suite and restore rehearsal. For every upgrade take a verified backup and prefer a compatible application rollback over destructive Down operations.