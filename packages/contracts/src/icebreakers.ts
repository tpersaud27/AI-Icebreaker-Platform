import { z } from "zod";

export const ProfileSchema = z.object({
  firstName: z.string().min(1).max(40).optional(),
  age: z.number().int().min(18).max(99).optional(),
  bio: z.string().max(1200).optional(),
  interests: z.array(z.string().min(1).max(40)).max(25).optional(),
  location: z.string().max(80).optional(),
});

export const GenerateIcebreakersRequestSchema = z.object({
  targetProfile: ProfileSchema,
  viewerProfile: ProfileSchema.optional(),
  count: z.number().int().min(1).max(5).optional().default(3),
});

export const GenerateIcebreakersResponseSchema = z.object({
  icebreakers: z.array(z.string().min(1)).min(1).max(5),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type GenerateIcebreakersRequest = z.infer<
  typeof GenerateIcebreakersRequestSchema
>;
export type GenerateIcebreakersResponse = z.infer<
  typeof GenerateIcebreakersResponseSchema
>;
