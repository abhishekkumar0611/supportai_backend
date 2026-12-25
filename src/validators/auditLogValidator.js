import { z } from "zod";

export const getAuditLogsSchema = z.object({
  params: z.object({
    organizationId: z.string().regex(
      /^[a-fA-F0-9]{24}$/,
      "Invalid organization ID"
    ),
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int()
      .min(1).max(100).default(20),

    action: z.string().max(100).optional(),
  }),
});