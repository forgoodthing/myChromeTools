import { buildExportPaths } from "../services/export-session";

type RouteApp = {
  post(path: string, handler: (request: { body: unknown }) => unknown): void;
};

export async function registerExportRoute(app: RouteApp) {
  app.post("/exports", (request) => {
    const session = request.body as { id: string };
    return buildExportPaths(session.id);
  });
}
