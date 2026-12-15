import { Router } from "express";

import authenticate from "../middlewares/authMiddleware.js";
import {
  getMyOrganizations,
  getCurrentOrganization,
} from "../controllers/organizationController.js";
import validate from "../middlewares/validate.middleware.js";
import {
  updateOrganizationSchema,
} from "../validators/organizationValidator.js";

import {
  updateOrganizationController,
} from "../controllers/organizationController.js";

const router = Router();

router.use(authenticate);

router.get("/", getMyOrganizations);
router.get("/:organizationId", getCurrentOrganization);

router.patch(
  "/:organizationId",
  validate(updateOrganizationSchema),
  updateOrganizationController
);


export default router;