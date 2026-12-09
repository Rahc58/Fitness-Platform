import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./middlewares/error.middleware";
import { apiLimiter } from "./middlewares/rate-limit.middleware";
import { routes } from "./routes";
import { fail } from "./utils/api-response";

export const createApp = () => {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin: env.clientOrigins,
    credentials: true,
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));

  app.use(env.apiPrefix, apiLimiter);
  app.use(env.apiPrefix, routes);

  app.use((_req, res) => {
    res.status(404).json(fail("Route not found", "ROUTE_NOT_FOUND"));
  });

  app.use(errorHandler);
  return app;
};
