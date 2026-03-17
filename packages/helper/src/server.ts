import { pathToFileURL } from "node:url";
import Fastify from "fastify";
import { registerExportRoute } from "./routes/export";
import { registerHealthRoute } from "./routes/health";

export async function createHelperServer() {
  const app = Fastify({ logger: false });

  await registerHealthRoute(app);
  await registerExportRoute(app);

  return app;
}

async function startServer() {
  const app = await createHelperServer();
  await app.listen({ host: "127.0.0.1", port: 4317 });
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  startServer().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
