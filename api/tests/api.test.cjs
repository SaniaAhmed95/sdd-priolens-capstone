const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createApi, parsePort } = require("../dist/server.js");

const server = createApi();
let origin;

before(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = "http://127.0.0.1:" + server.address().port;
});

after(() => new Promise(resolve => server.close(resolve)));

test("GET /health returns the JSON liveness contract", async () => {
  const response = await fetch(origin + "/health");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("unknown routes return 404", async () => {
  const response = await fetch(origin + "/health/other");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Not found" });
});

test("POST /health advertises GET only", async () => {
  const response = await fetch(origin + "/health", { method: "POST" });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET");
  await response.text();
});

test("PORT defaults to 3000 and accepts configured ports", () => {
  assert.equal(parsePort(undefined), 3000);
  for (const port of [1, 4200, 65535]) assert.equal(parsePort(String(port)), port);
});

test("invalid PORT values fail before listening", () => {
  for (const value of ["", "0", "-1", "1.5", "3000abc", "65536"]) {
    assert.throws(() => parsePort(value), /PORT/);
  }
});

test("compiled entry point serves health on the configured port", { timeout: 10000 }, async (t) => {
  const { spawn } = require("node:child_process");
  const { createServer } = require("node:net");
  const { createInterface } = require("node:readline");

  // Ask the OS for an unused port without relying on the default being free.
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));

  const child = spawn(process.execPath, [require.resolve("../dist/server.js")], {
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "inherit"],
    windowsHide: true,
  });
  t.after(() => {
    if (child.exitCode === null) child.kill();
  });

  const lines = createInterface({ input: child.stdout });
  const { value: message } = await lines[Symbol.asyncIterator]().next();
  const url = `http://127.0.0.1:${port}`;
  assert.ok(message?.includes(url), "Expected the configured local address at startup");
  const response = await fetch(url + "/health", { signal: AbortSignal.timeout(3000) });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});
