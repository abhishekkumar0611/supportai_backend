import { Router } from "express";

import auth from "../middlewares/authMiddleware.js";

import validate from "../middlewares/validate.middleware.js";

import {
  authorizeRoles,
} from "../middlewares/organizationRoleMiddleware.js";

import {
  requirePermission,
} from "../middlewares/permissionMiddleware.js";

import {
  PERMISSIONS,
} from "../constants/permissions.js";

import {
  getAuditLogs,
} from "../controllers/auditLogController.js";

import {
  getAuditLogsSchema,
} from "../validators/auditLogValidator.js";

const router = Router();

router.use(auth);

router.get(
  "/:organizationId/audit-logs",
  validate(getAuditLogsSchema),
  authorizeRoles("owner", "admin"),
  requirePermission(PERMISSIONS.AUDIT_READ),
  getAuditLogs
);

export default router;