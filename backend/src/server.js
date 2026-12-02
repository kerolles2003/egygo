import "dotenv/config"; // Load env vars immediately
import { createServer } from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { configureCloudinary } from "./config/cloudinary.js";
import { initializeMailer } from "./utils/mailer.js";
import { initializeSocketServer } from "./sockets/index.js";

// Hard requirements: the API cannot work without these.
const requiredEnvVars = ["MONGO_URI", "JWT_SECRET"];
// Feature requirements: the related feature fails without these.
const recommendedEnvVars = [
  "FRONTEND_URL",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "EMAIL_SMTP_HOST",
  "EMAIL_USER",
  "EMAIL_PASS",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "AGORA_APP_ID",
  "AGORA_APP_CERTIFICATE",
  "GEMINI_API_KEY",
];

const missing = requiredEnvVars.filter((v) => !process.env[v]);
if (missing.length > 0) {
  console.error(`Error: missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
const missingOptional = recommendedEnvVars.filter((v) => !process.env[v]);
if (missingOptional.length > 0) {
  console.warn(`Warning: features disabled, env vars not set: ${missingOptional.join(", ")}`);
}

const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || "0.0.0.0";

// One HTTP server for both Express and Socket.io
const httpServer = createServer(app);

const startServer = async () => {
  await connectDB();
  configureCloudinary();
  initializeMailer();
  initializeSocketServer(httpServer);
  console.log("Socket.io server initialized");

  httpServer.listen(PORT, HOST, () => {
    console.log(`EgyGo API listening on http://${HOST}:${PORT} (${process.env.NODE_ENV || "development"})`);
    console.log(`Health: /health  Docs: /api-docs`);
  });
};

const shutdown = (signal) => {
  console.log(`${signal} received: closing HTTP server`);
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 10000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => {
  console.error("Unhandled promise rejection:", err);
});

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

export default app;
