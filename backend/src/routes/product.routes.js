
import express from "express";

import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";

import {
  getAdminProductStats,
  getAdminProducts,
} from "../controllers/adminProduct.controller.js";

import { protectAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Admin-only routes: keep these before /:slug
router.get("/admin/stats", protectAdmin, getAdminProductStats);
router.get("/admin/list", protectAdmin, getAdminProducts);

// Public product routes
router.get("/", getProducts);
router.get("/:slug", getProductBySlug);

// Admin product operations
router.post("/", protectAdmin, createProduct);
router.put("/:id", protectAdmin, updateProduct);
router.delete("/:id", protectAdmin, deleteProduct);

export default router;
