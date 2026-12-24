
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Admin from "../models/Admin.js";

const resetAdminPassword = async () => {
  try {
    const {
      MONGODB_URI,
      ADMIN_EMAIL,
      ADMIN_PASSWORD,
    } = process.env;

    if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Required environment variables are missing.");
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error("Password must be at least 12 characters.");
    }

    await mongoose.connect(MONGODB_URI);

    console.log("MongoDB connected successfully.");

    const admin = await Admin.findOne({
      email: ADMIN_EMAIL.trim().toLowerCase(),
    });

    if (!admin) {
      throw new Error("Admin account not found.");
    }

    const hashedPassword = await bcrypt.hash(
      ADMIN_PASSWORD,
      12
    );

    admin.password = hashedPassword;
    admin.isActive = true;

    await admin.save();

    console.log("Admin password updated successfully.");
    console.log(`Admin email: ${admin.email}`);

  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword();
