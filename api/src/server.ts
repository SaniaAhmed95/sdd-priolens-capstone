import { createServer } from "node:http";

export function parsePort(value: string | undefined): number {
  if (value === undefined) return 3000;
  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer from 1 to 65535");
  }
  return port;
}

export function createApi() {
  return createServer((request, response) => {
    const path = request.url?.split("?", 1)[0];
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    if (path !== "/health") {
      response.writeHead(404).end(JSON.stringify({ error: "Not found" }));
    } else if (request.method !== "GET") {
      response.writeHead(405, { Allow: "GET" }).end(JSON.stringify({ error: "Method not allowed" }));
    } else {
      response.writeHead(200).end(JSON.stringify({ status: "ok" }));
    }
  });
}

if (require.main === module) {
  const port = parsePort(process.env.PORT);
  createApi().listen(port, "127.0.0.1", () => {
    console.log(`PrioLens API listening on http://127.0.0.1:${port}`);
  });
}
