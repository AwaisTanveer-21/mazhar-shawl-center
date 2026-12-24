import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export const protectAdmin = async (req, res, next) => {
  try {
    // 1. Get token from request headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find admin in database
    const admin = await Admin.findById(decoded.id);

    if (!admin || !admin.isActive || admin.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "Admin account is invalid or inactive.",
      });
    }

    // 4. Attach admin information to request
    req.admin = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };

    // 5. Allow request to continue
    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    next(error);
  }
};

// GET /api/auth/me
export const getAdminProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin profile fetched successfully.",
    admin: req.admin,
  });
};