type RouteApp = {
  get(path: string, handler: () => unknown): void;
};

export async function registerHealthRoute(app: RouteApp) {
  app.get("/health", () => ({ status: "ok" }));
}
