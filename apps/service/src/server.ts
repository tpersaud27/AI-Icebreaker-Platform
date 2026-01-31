import Fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import { env } from "./lib/env.js";
import { icebreakerRoutes } from "./routes/icebreakers.js";

const app = Fastify({
  logger:
    env.NODE_ENV === "development"
      ? {
          transport: {
            target: "pino-pretty",
            options: { translateTime: "HH:MM:ss Z", ignore: "pid,hostname" },
          },
        }
      : true,
});

app.setErrorHandler((error, req, reply) => {
  req.log.error(error);
  const status = (error as any).statusCode ?? 500;
  reply.status(status).send({
    error: status >= 500 ? "InternalError" : "RequestError",
    message: error.message ?? "Unknown error",
  });
});

async function main() {
  await app.register(rateLimit, { max: 60, timeWindow: "1 minute" });
  await app.register(icebreakerRoutes);

  app.get("/health", async () => ({ ok: true }));

  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  app.log.info(`service listening on ${env.PORT}`);
}

main().catch((err) => {
  app.log.error(err);
  process.exit(1);
});
