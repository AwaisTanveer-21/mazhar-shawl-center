
import express from "express";

import { createOrder } from "../controllers/order.controller.js";

import {
  getAdminOrderStats,
  getAdminOrders,
  updateOrderStatus,
} from "../controllers/adminOrder.controller.js";

import {
  trackCustomerOrder,
} from "../controllers/customerOrder.controller.js";

import { protectAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public customer order tracking
router.post("/track", trackCustomerOrder);

// Admin analytics
router.get("/admin/stats", protectAdmin, getAdminOrderStats);

// Admin order management
router.get("/admin", protectAdmin, getAdminOrders);

router.patch(
  "/admin/:id/status",
  protectAdmin,
  updateOrderStatus
);

// Customer order creation
router.post("/", createOrder);

export default router;
