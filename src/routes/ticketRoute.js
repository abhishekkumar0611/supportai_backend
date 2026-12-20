import express from "express";

import auth from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  authorizeRoles,
} from "../middlewares/organizationRole.middleware.js";

import {
  requirePermission,
} from "../middlewares/permission.middleware.js";

import {
  PERMISSIONS,
} from "../constants/permissions.js";

import {
  createTicket,
} from "../controllers/ticket.controller.js";

import {
  createTicketSchema,
} from "../validators/ticket.validator.js";

const router = express.Router();

router.use(auth);

router.post(
  "/:organizationId/tickets",
  validate(createTicketSchema),
  authorizeRoles("owner", "admin", "manager", "agent"),
  requirePermission(PERMISSIONS.TICKET_CREATE),
  createTicket
);

export default router;