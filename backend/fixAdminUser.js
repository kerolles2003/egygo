import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, ".env") });

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};

// User Schema (minimal version)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  phone: String,
  role: {
    type: String,
    enum: ["tourist", "guide", "admin"],
  },
  isActive: Boolean,
});

const User = mongoose.model("User", userSchema);

async function fixAdminUser() {
  await connectDB();

  try {
    // Get email from command line or use default
    const email = process.argv[2];
    const newPassword = process.argv[3];

    if (!email || !newPassword) {
      console.log("❌ Usage: node fixAdminUser.js <email> <newPassword>");
      console.log(
        "Example: node fixAdminUser.js user@example.com MyNewPass123"
      );
      process.exit(1);
    }

    // Find the user
    const user = await User.findOne({ email });

    if (!user) {
      console.log(`❌ User with email ${email} not found`);
      process.exit(1);
    }

    console.log(`\n📋 Current user info:`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Active: ${user.isActive}`);

    // Hash the password manually
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update directly to bypass pre-save hook
    await User.updateOne(
      { email },
      {
        $set: {
          password: hashedPassword,
          role: "admin",
          isActive: true,
        },
      }
    );

    console.log("\n✅ User updated successfully!");
    console.log(`   Email: ${email}`);
    console.log(`   Role: admin`);
    console.log(`   New Password: ${newPassword}`);
    console.log(`\n🔐 You can now login with:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${newPassword}`);
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n👋 Disconnected from MongoDB");
  }
}

fixAdminUser();
