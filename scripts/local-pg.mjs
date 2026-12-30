import { PGlite } from "@electric-sql/pglite";
import { createServer } from "pglite-server";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.resolve(process.cwd(), ".local-pgdata");
fs.mkdirSync(dataDir, { recursive: true });

const db = new PGlite(dataDir);
await db.waitReady;

const port = Number(process.env.LOCAL_PG_PORT || 5432);
const host = "127.0.0.1";

const server = createServer(db);
server.listen(port, host, () => {
  console.log(`Local PostgreSQL (PGlite) listening on ${host}:${port}`);
  console.log(`Data directory: ${dataDir}`);
});

const shutdown = async () => {
  server.close();
  await db.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
