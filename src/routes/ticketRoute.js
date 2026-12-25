import express from "express";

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
  assignTicket,
  unassignTicket,
  updateTicketStatus,
  updateTicketPriority
} from "../controllers/ticketController.js";

import {
  assignTicketSchema,
  unassignTicketSchema,
  updateTicketStatusSchema,
  updateTicketPrioritySchema
} from "../validators/ticketValidator.js";

const router = express.Router();

router.use(auth);

router.patch(
  "/:organizationId/tickets/:ticketId/assign",
  validate(assignTicketSchema),
  authorizeRoles("owner", "admin", "manager"),
  requirePermission(PERMISSIONS.TICKET_ASSIGN),
  assignTicket
);

router.patch(
  "/:organizationId/tickets/:ticketId/unassign",
  validate(unassignTicketSchema),
  authorizeRoles("owner", "admin", "manager"),
  requirePermission(PERMISSIONS.TICKET_ASSIGN),
  unassignTicket
);

router.patch(
  "/:organizationId/tickets/:ticketId/status",
  validate(updateTicketStatusSchema),
  authorizeRoles("owner", "admin", "manager", "agent"),
  requirePermission(PERMISSIONS.TICKET_UPDATE),
  updateTicketStatus
);

router.patch(
  "/:organizationId/tickets/:ticketId/priority",
  validate(updateTicketPrioritySchema),
  authorizeRoles("owner", "admin", "manager"),
  requirePermission(PERMISSIONS.TICKET_UPDATE),
  updateTicketPriority
);
export default router;