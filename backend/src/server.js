import "dotenv/config"; // Load env vars immediately
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { configureCloudinary } from "./config/cloudinary.js";
import { initializeMailer } from "./utils/mailer.js";

// Initialize services for serverless
(async () => {
  try {
    await connectDB();
    configureCloudinary();
    initializeMailer();
  } catch (error) {
    console.error("Failed to initialize services:", error);
  }
})();

export default app;
