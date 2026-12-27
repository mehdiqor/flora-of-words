# Hosted service foundation

Flora's hosted editor is served by one ASP.NET Core process with one SQLite store. The host serves the generated index at `/` and the hashed JavaScript, CSS and font files under `/assets/` when hosting is enabled. The generated index includes the `flora-shop` marker. The database, key ring and configuration are private to the service. This foundation exposes infrastructure routes and leaves business routes to their numbered work orders.

## Configuration

| Environment variable | Purpose |
|---|---|
| `PublicOrigin` | Canonical HTTP or HTTPS origin without a trailing slash. Development requires a loopback host. Other environments require HTTPS and an explicitly approved non-loopback host. |
| `ApprovedHosts__0` | First approved host name, without a scheme, port or path. Use consecutive indexes for more hosts. |
| `WebRootPath` | Absolute directory containing the built Vite `index.html` and `assets`. |
| `DataDirectory` | Absolute path to a durable, service-owned local directory for `flora.db` and its SQLite files. |
| `KeyRing__Directory` | Absolute path to an existing, writable key ring directory owned by the service. |
| `KeyRing__CertificatePath` | Absolute path outside the web directory to a PKCS#12 certificate with a valid RSA private key. Required outside Development. |
| `KeyRing__CertificatePassword` | Password from the process environment or secret store if the certificate is protected. |
| `Flags__Hosted` | Enables the hosted index and assets. All feature flags default to false. |
| `Providers__Payment`, `Providers__Email`, `Providers__Sms` | `Disabled`, `Fake` or `Live`. Fake configuration is accepted only in loopback Development and cannot coexist with live configuration. The foundation has no provider integrations. |

Keep the web, data and key directories separate. Mount the web output read-only for a production deployment. Give the service identity access to its store, key ring and certificate. Keep one writer on the same local persistent store across restarts. Terminate production HTTPS at the ingress and configure that ingress to route the approved public host. Back up the database, the key ring and its certificate together before upgrades.

## Local Compose deployment

Run `npm ci` and `npm run build` first. The hosted Dockerfile consumes the generated `dist/index.html` and `dist/assets`. Choose a free loopback port and two existing durable directories outside the project. Set `FLORA_HOST_PORT`, `FLORA_DATA_DIRECTORY` and `FLORA_KEY_DIRECTORY` in the shell. Give the image's `app` user write access to the two mounted directories. On Linux the .NET base image uses UID 1654 by default.

Apply the initial migration explicitly before starting the service. Run these PowerShell commands from the repository root.

```powershell
dotnet tool restore
dotnet ef database update --project api/Flora.Infrastructure --startup-project api/Flora.Api -- --DataDirectory $env:FLORA_DATA_DIRECTORY
docker compose -f compose.hosted.yaml up --build -d
Invoke-RestMethod "http://127.0.0.1:$env:FLORA_HOST_PORT/health/ready"
```

Stop it with `docker compose -f compose.hosted.yaml down`. The bind mounts retain the store and keys. Apply later migrations explicitly against the verified target with the service stopped and a verified backup. A new process never applies migrations during startup or readiness. The local Compose example binds to loopback and uses Development configuration.

## Verification

- `GET /health/live` reports process liveness. `GET /health/ready` returns 200 only when the schema is current and the key ring can protect data. Missing or pending schema and unavailable key material return a generic 503. Probes expose no store or key details.
- `/api/v1` returns camel-case faults with `key`, `message`, `traceId` and `fieldNames`. Error messages support English and Persian. The request body limit is 64 KiB, and JSON binding rejects duplicate and unknown properties.
- `node tests/hosted.mjs <output-file>` verifies clean migration, host restarts, hosted browser behavior and development OpenAPI export. See the [work order](Action_Plans/02-serviceFoundation-implemented.md) for the full check matrix.