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