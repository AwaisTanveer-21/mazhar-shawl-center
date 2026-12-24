import express from "express";

import {
  loginAdmin,
  getAdminProfile,
} from "../controllers/auth.controller.js";

import { protectAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public login route
router.post("/login", loginAdmin);

// Protected admin profile route
router.get("/me", protectAdmin, getAdminProfile);

export default router;