import { Router } from "express";

import authenticate from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  inviteMemberSchema,
  acceptInvitationSchema,
  rejectInvitationSchema,
  listInvitationsSchema,
  revokeInvitationSchema,
} from "../validators/organizationInvitationValidator.js";

import {
  inviteMemberController,
  acceptInvitationController,
  rejectInvitationController,
  listInvitationsController,
  revokeInvitationController,
} from "../controllers/organizationInvitationController.js";

const router = Router();

router.use(authenticate);

router.post(
  "/invitations/accept",
  validate(acceptInvitationSchema),
  acceptInvitationController
);

router.post(
  "/invitations/reject",
  validate(rejectInvitationSchema),
  rejectInvitationController
);

router.post(
  "/:organizationId/invitations",
  validate(inviteMemberSchema),
  inviteMemberController
);

router.get(
  "/:organizationId/invitations",
  validate(listInvitationsSchema),
  listInvitationsController
);

router.delete(
  "/:organizationId/invitations/:invitationId",
  validate(revokeInvitationSchema),
  revokeInvitationController
);

export default router;