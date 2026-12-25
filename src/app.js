
import "./config/env.js";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import env from "./config/env.js";

import authRoute from './routes/authRoute.js';
import OrganizationRoute from './routes/organizationRoute.js';


import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

import organizationMemberRoutes from "./routes/organizationMemberRoute.js";

import organizationInvitationRoutes
  from "./routes/organizationInvitationRoute.js";

import ticketRoute from "./routes/ticketRoute.js";

import auditLogRoute from "./routes/auditLogRoute.js";


const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Request parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Logging
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SupportAI API is running",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// API root
app.get("/api/v1", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to SupportAI API",
    version: "1.0.0",
  });
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/organizations", OrganizationRoute);

app.use("/api/v1/organizations", organizationMemberRoutes);

app.use(
  "/api/v1/organizations",
  organizationInvitationRoutes
);

app.use("/api/v1/organizations", ticketRoute);

app.use(
  "/api/v1/organizations",
  auditLogRoute
);

// Mount API routes here in upcoming phases
// app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/organizations", organizationRoutes);
// app.use("/api/v1/tickets", ticketRoutes);

// 404 middleware
app.use(notFoundMiddleware);

// Global error middleware (must be last)
app.use(errorMiddleware);

export default app;