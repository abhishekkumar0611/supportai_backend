import { Router } from "express";

import authenticate from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  getOrganizationMembersSchema,
} from "../validators/organizationMemberValidator.js";

import {
  getOrganizationMembersController,
} from "../controllers/organizationMemberController.js";

const router = Router();

router.use(authenticate);

router.get(
  "/:organizationId/members",
  validate(getOrganizationMembersSchema),
  getOrganizationMembersController
);

export default router;