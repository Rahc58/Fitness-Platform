import http from "node:http";
import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";

const start = async (): Promise<void> => {
  await connectDatabase();

  const app = createApp();
  const server: http.Server = app.listen(env.port, () => {
    console.log(`[server] listening on http://localhost:${env.port}${env.apiPrefix}`);
  });

  let shutdownStarted = false;

  const shutdown = (signal: string): void => {
    if (shutdownStarted) {
      return;
    }
    shutdownStarted = true;

    console.log(`[server] received ${signal}; shutting down`);
    server.close(() => {
      void disconnectDatabase()
        .finally(() => process.exit(0))
        .catch(() => process.exit(1));
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
};

void start().catch((error: unknown) => {
  console.error("[server] failed to start", error);
  process.exit(1);
});
