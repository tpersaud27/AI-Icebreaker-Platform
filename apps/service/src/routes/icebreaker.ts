import type { FastifyInstance } from "fastify";
import {
  GenerateIcebreakersRequestSchema,
  GenerateIcebreakersResponseSchema,
} from "@icebreaker/contracts";
import { assertServiceAuth } from "../middleware/auth.js";
import { openai } from "../services/openaiClient.js";
import { buildIcebreakerPrompt } from "../services/promptBuilder.js";
import { env } from "../lib/env.js";

export async function icebreakerRoutes(app: FastifyInstance) {
  app.post(
    "/v1/icebreakers/generate",
    {
      config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
    },
    async (req, reply) => {
      assertServiceAuth(req);

      const parsed = GenerateIcebreakersRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.status(400).send({
          error: "BadRequest",
          message: "Invalid request body",
          details: parsed.error.flatten(),
        });
      }

      const { targetProfile, viewerProfile, count } = parsed.data;

      const { system, user } = buildIcebreakerPrompt({
        target: targetProfile,
        viewer: viewerProfile,
        count,
      });

      const completion = await openai.chat.completions.create({
        model: env.OPENAI_MODEL,
        temperature: 0.7,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      });

      const raw = completion.choices[0]?.message?.content ?? "";

      let json: unknown;
      try {
        json = JSON.parse(raw);
      } catch {
        req.log.error({ raw }, "Model returned non-JSON");
        return reply.status(502).send({
          error: "BadGateway",
          message: "AI returned invalid JSON",
        });
      }

      const out = GenerateIcebreakersResponseSchema.safeParse(json);
      if (!out.success) {
        req.log.error(
          { raw, issues: out.error.issues },
          "Bad AI response shape",
        );
        return reply.status(502).send({
          error: "BadGateway",
          message: "AI returned unexpected shape",
        });
      }

      // Clean & enforce count
      const icebreakers = out.data.icebreakers
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, count);

      return reply.send({ icebreakers });
    },
  );
}
