import { z } from "zod";

export const inviteMemberSchema = z.object({
  params: z.object({
    organizationId: z.string().min(1),
  }),

  body: z.object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email")
      .transform((email) => email.toLowerCase()),

    role: z.enum(["admin", "manager", "agent"])
      .default("agent"),
  }).strict(),
});

export const acceptInvitationSchema = z.object({
  body: z.object({
    token: z.string().length(64, "Invalid invitation token"),
  }).strict(),
});

export const rejectInvitationSchema = z.object({
  body: z.object({
    token: z.string().regex(/^[a-f0-9]{64}$/, "Invalid token"),
  }).strict(),
});

export const listInvitationsSchema = z.object({
  params: z.object({
    organizationId: z.string().min(1),
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.enum([
      "pending",
      "accepted",
      "rejected",
      "expired",
      "revoked",
    ]).optional(),
  }),
});

export const revokeInvitationSchema = z.object({
  params: z.object({
    organizationId: z.string().min(1),
    invitationId: z.string().min(1),
  }),
});