import { Router } from "express";

import authenticate from "../middlewares/authMiddleware.js";
import {
  getMyOrganizations,
  getCurrentOrganization,
} from "../controllers/organizationController.js";

const router = Router();

router.use(authenticate);

router.get("/", getMyOrganizations);
router.get("/:organizationId", getCurrentOrganization);


export default router;