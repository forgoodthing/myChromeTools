import Fastify from "fastify";
import { registerExportRoute } from "./routes/export";
import { registerHealthRoute } from "./routes/health";

export async function createHelperServer() {
  const app = Fastify({ logger: false });

  await registerHealthRoute(app);
  await registerExportRoute(app);

  return app;
}
