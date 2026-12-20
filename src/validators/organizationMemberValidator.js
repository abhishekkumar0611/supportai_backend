import { z } from "zod";
import {
  ROLES,
  ORGANIZATION_ROLES,
} from "../constants/roles.js";

const objectId = z.string().regex(
  /^[a-fA-F0-9]{24}$/,
  "Invalid ID"
);

// Owner cannot be assigned through the role update API.
const assignableRoles = ORGANIZATION_ROLES.filter(
  (role) => role !== ROLES.OWNER
);

export const getOrganizationMembersSchema = z.object({
  params: z.object({
    organizationId: objectId,
  }),

  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional(),
    role: z.enum(ORGANIZATION_ROLES).optional(),
    status: z.string().trim().optional(),
  }),
});

export const updateMemberRoleSchema = z.object({
  params: z.object({
    organizationId: objectId,
    memberId: objectId,
  }),

  body: z.object({
    role: z.enum(assignableRoles),
  }),
});

export const removeMemberSchema = z.object({
  params: z.object({
    organizationId: objectId,
    memberId: objectId,
  }),
});