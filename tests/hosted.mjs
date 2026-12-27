import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { access, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const workspace = await mkdtemp(join(tmpdir(), "flora-hosted-"));
const data = join(workspace, "data");
const keys = join(workspace, "keys");
const api = "api/Flora.Api";
const infrastructure = "api/Flora.Infrastructure";
const environment = {
  ...process.env,
  ASPNETCORE_ENVIRONMENT: "Development",
  DOTNET_ENVIRONMENT: "Development",
  PublicOrigin: "http://127.0.0.1",
  DataDirectory: data,
  WebRootPath: resolve("dist"),
  KeyRing__Directory: keys,
  Flags__Hosted: "true",
};

async function run(command, args, env = process.env) {
  const child = spawn(command, args, { env, stdio: "inherit" });
  const [code] = await once(child, "exit");
  assert.equal(code, 0, `${command} ${args.join(" ")}`);
}

async function withHost(check) {
  const child = spawn("dotnet", [
    `${api}/bin/Release/net10.0/Flora.Api.dll`, "--urls", "http://127.0.0.1:0",
  ], { env: environment, stdio: ["ignore", "pipe", "pipe"] });
  const stopped = once(child, "close");
  let log = "";
  try {
    const url = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(`Host did not start\n${log}`)), 20_000);
      child.once("error", (error) => {
        clearTimeout(timeout);
        reject(error);
      });
      child.once("exit", (code) => {
        clearTimeout(timeout);
        reject(new Error(`Host exited with code ${code}\n${log}`));
      });
      const capture = (chunk) => {
        log = (log + chunk.toString()).slice(-12_000);
        const address = log.match(/Now listening on: (http:\/\/127\.0\.0\.1:\d+)/)?.[1];
        if (address) {
          clearTimeout(timeout);
          resolve(address);
        }
      };
      child.stdout.on("data", capture);
      child.stderr.on("data", capture);
    });
    await check(url);
  } finally {
    child.kill();
    await stopped;
  }
}

const readiness = (url) => fetch(`${url}/health/ready`, { signal: AbortSignal.timeout(5_000) });
try {
  await Promise.all([mkdir(data), mkdir(keys)]);
  await withHost(async (url) => {
    assert.equal((await readiness(url)).status, 503);
    await assert.rejects(access(join(data, "flora.db")), { code: "ENOENT" });
  });

  const migration = ["ef", "database", "update", "--project", infrastructure, "--startup-project", api,
    "--configuration", "Release", "--no-build", "--", "--DataDirectory", data];
  await run("dotnet", migration);
  await run("dotnet", migration);

  await withHost(async (url) => {
    assert.equal((await readiness(url)).status, 200);
    assert.match(await (await fetch(url)).text(), /<meta name="flora-shop" content="enabled">/);
    assert.equal((await fetch(`${url}/Flora.html`)).status, 404);
  });

  await withHost(async (url) => {
    assert.equal((await readiness(url)).status, 200);
    const document = await fetch(`${url}/openapi/v1.json`);
    assert.equal(document.status, 200);
    const schema = await document.json();
    assert.ok(schema.paths["/health/ready"].get.responses["503"]);
    if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(schema, null, 2));

    for (const script of ["smoke", "legacy-gift"]) {
      await run(process.execPath, [`tests/${script}.mjs`], { ...process.env, FLORA_URL: url });
    }
  });
  console.log("Hosted assets, explicit migration, restart readiness and OpenAPI verified");
} finally {
  await rm(workspace, { recursive: true, force: true });
}