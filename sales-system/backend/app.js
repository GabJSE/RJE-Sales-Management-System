import cors from "cors";
import express from "express";
import connectDatabase from "./config/database.js";
import { allowedOrigins, validateRuntimeConfig } from "./config/runtime.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { sensitiveLimit } from "./middleware/sensitiveLimit.js";
import { protectCookieOrigin } from "./middleware/session.js";
import { authenticate } from "./middleware/auth.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import backupRoutes from "./routes/backupRoutes.js";
import tiktokRoutes from "./routes/tiktokRoutes.js";
import tiktokCustomerServiceRoutes from "./routes/tiktokCustomerServiceRoutes.js";


export function createApp({ connect = connectDatabase } = {}) {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.VERCEL === "1") app.set("trust proxy", 1);
  app.set("query parser", "simple");


  app.use((req, res, next) => {
    res.set({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Permissions-Policy": "camera=(), microphone=(), geolocation=()" });
    if (process.env.NODE_ENV === "production") res.set("Strict-Transport-Security", "max-age=31536000");
    next();
  });
  app.use(cors({
    credentials: true,
    origin: (origin, callback) => {
      if (!origin || allowedOrigins().includes(origin)) return callback(null, true);
      return callback(Object.assign(new Error("Origin is not allowed by the server."), { statusCode: 403 }));
    },
  }));
  app.use(protectCookieOrigin);
  app.use(express.json({ limit: "1mb", verify: (req, _res, buffer) => { req.rawBody = Buffer.from(buffer); } }));
  app.use((req, res, next) => {
    if (Object.entries(req.query).some(([key, value]) => typeof value !== "string" || /[\[\]$]/.test(key))) return res.status(400).json({ message: "Query parameters must be scalar values." });
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use(async (_req, res, next) => {
    try { validateRuntimeConfig(); await connect(); next(); } catch (error) { console.error("Database unavailable", { name: error.name, code: error.code }); res.status(503).json({ message: "Database temporarily unavailable." }); }
  });
  app.get("/api/ready", (_req, res) => res.json({ status: "ready" }));
  app.use("/api", sensitiveLimit({ limit: 600, windowMs: 60_000, scope: "api" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/backups", backupRoutes);
  app.use("/api/tiktok/customer-service", tiktokCustomerServiceRoutes);
  app.use("/api/tiktok", tiktokRoutes);
  app.use("/api/dashboard", authenticate, dashboardRoutes);
  app.use((_req, res) => res.status(404).json({ message: "API endpoint not found." }));

  app.use((error, _req, res, _next) => {
    if (error.code === 20 || error.message?.includes("Transaction numbers are only allowed")) {
      return res.status(503).json({ message: "Inventory updates require MongoDB transactions. Use MongoDB Atlas or a replica-set deployment." });
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];
      return res.status(409).json({ message: duplicateField ? `A record with this ${duplicateField} already exists.` : "A record with the same unique value already exists." });
    }

    if (error.name === "VersionError") return res.status(409).json({ message: "This order changed during synchronization. Reload it and retry your capital cost edit." });

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((item) => item.message);
      return res.status(400).json({ message: messages.join(" ") });
    }

    if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON request." });
    if (error.type === "entity.too.large") return res.status(413).json({ message: "Request body is too large." });
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    console.error("API request failed", { name: error.name, code: error.code });
    res.status(500).json({ message: "Something went wrong on the server." });
  });

  return app;
}

export default createApp();
