import type { FastifyRequest } from "fastify";
import { env } from "../lib/env.js";

export function assertServiceAuth(req: FastifyRequest) {
  const key = req.headers["x-service-key"];
  if (!key || Array.isArray(key) || key !== env.SERVICE_API_KEY) {
    const err: any = new Error("Unauthorized");
    err.statusCode = 401;
    throw err;
  }
}
