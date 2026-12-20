import { Router } from "express";

import authenticate from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  authorizeRoles,
} from "../middlewares/organizationRoleMiddleware.js";

import {
  requirePermission,
} from "../middlewares/permissionMiddleware.js";

import { ROLES } from "../constants/roles.js";
import { PERMISSIONS } from "../constants/permissions.js";

import {
  getOrganizationMembersSchema,
  updateMemberRoleSchema,
  removeMemberSchema,
} from "../validators/organizationMemberValidator.js";

import {
  getOrganizationMembersController,
  updateMemberRole,
  removeMember,
} from "../controllers/organizationMemberController.js";

const router = Router();

router.use(authenticate);

// Get organization members
router.get(
  "/:organizationId/members",
  validate(getOrganizationMembersSchema),
  authorizeRoles(
    ROLES.OWNER,
    ROLES.ADMIN,
    ROLES.MANAGER
  ),
  requirePermission(PERMISSIONS.MEMBER_READ),
  getOrganizationMembersController
);

// Update member role
router.patch(
  "/:organizationId/members/:memberId/role",
  validate(updateMemberRoleSchema),
  authorizeRoles(ROLES.OWNER, ROLES.ADMIN),
  requirePermission(PERMISSIONS.MEMBER_UPDATE_ROLE),
  updateMemberRole
);

// Remove organization member
router.delete(
  "/:organizationId/members/:memberId",
  validate(removeMemberSchema),
  authorizeRoles(ROLES.OWNER, ROLES.ADMIN),
  requirePermission(PERMISSIONS.MEMBER_REMOVE),
  removeMember
);

export default router;