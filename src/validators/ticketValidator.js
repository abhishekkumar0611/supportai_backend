import { z } from "zod";

const objectId = z.string().regex(
  /^[a-fA-F0-9]{24}$/,
  "Invalid ID"
);

export const assignTicketSchema = z.object({
  params: z.object({
    organizationId: objectId,
    ticketId: objectId,
  }),

  body: z.object({
    assignedTo: objectId,
  }),
});

export const unassignTicketSchema = z.object({
  params: z.object({
    organizationId: objectId,
    ticketId: objectId,
  }),
});

export const updateTicketStatusSchema = z.object({
  params: z.object({
    organizationId: objectId,
    ticketId: objectId,
  }),

  body: z.object({
    status: z.enum([
      "open",
      "in_progress",
      "pending",
      "resolved",
      "closed",
    ]),
  }),
});

export const updateTicketPrioritySchema = z.object({
  params: z.object({
    organizationId: objectId,
    ticketId: objectId,
  }),

  body: z.object({
    priority: z.enum([
      "low",
      "medium",
      "high",
      "urgent",
    ]),
  }),
});