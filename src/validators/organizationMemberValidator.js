import { z } from "zod";

export const getOrganizationMembersSchema = z.object({
  params: z.object({
    organizationId: z.string().min(1),
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),

    search: z.string().trim().optional(),

    role: z.string().trim().optional(),

    status: z.string().trim().optional(),
  }),
});