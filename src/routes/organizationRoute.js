import { Router } from "express";

import authenticate from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  getMyOrganizations,
  getCurrentOrganization,
  updateOrganizationController,
  createOrganizationController,
} from "../controllers/organizationController.js";

import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "../validators/organizationValidator.js";

const router = Router();

router.use(authenticate);

// Get all organizations
router.get("/", getMyOrganizations);

// Create organization
router.post(
  "/",
  validate(createOrganizationSchema),
  createOrganizationController
);

// Get organization by ID
router.get(
  "/:organizationId",
  getCurrentOrganization
);

// Update organization
router.patch(
  "/:organizationId",
  validate(updateOrganizationSchema),
  updateOrganizationController
);

export default router;