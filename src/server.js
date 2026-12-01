
import "./config/env.js";

import http from "http";
import mongoose from "mongoose";

import app from "./app.js";
import connectDB from "./config/db.js";
import env from "./config/env.js";

const startServer = async () => {
  try {
    // Connect to database before accepting requests
    await connectDB();

    // Create HTTP server
    const server = http.createServer(app);

    server.listen(env.PORT, () => {
      console.log("--------------------------------");
      console.log(`SupportAI server running`);
      console.log(`Port: ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(
        `Health: http://localhost:${env.PORT}/api/v1/health`
      );
      console.log("--------------------------------");
    });

    let isShuttingDown = false;

    const shutdown = async (signal) => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      server.close(async (error) => {
        if (error) {
          console.error("HTTP server shutdown error:", error);
          process.exitCode = 1;
        }

        try {
          await mongoose.connection.close();
          console.log("MongoDB connection closed");
        } catch (dbError) {
          console.error(
            "MongoDB shutdown error:",
            dbError.message
          );

          process.exitCode = 1;
        }

        process.exit();
      });

      // Force shutdown if requests don't finish in 10 seconds
      setTimeout(() => {
        console.error("Forced shutdown due to timeout");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();