
import express from "express";
import authenticate from "../middlewares/authMiddleware.js";
import { getMe } from "../controllers/authController.js";

import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/authController.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/authValidator.js";


import validate from "../middlewares/validate.middleware.js";


const router = express.Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

router.post("/refresh", refresh);

router.get("/me", authenticate, getMe);

router.post("/logout", logout);

export default router;