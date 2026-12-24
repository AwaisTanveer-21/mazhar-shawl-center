
import express from "express";

import {
  uploadProductImage,
  uploadProductImages,
} from "../controllers/upload.controller.js";

import upload from "../middlewares/upload.middleware.js";
import { protectAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Upload one product image.
router.post(
  "/product-image",
  protectAdmin,
  upload.single("image"),
  uploadProductImage
);

// Upload multiple product images.
router.post(
  "/product-images",
  protectAdmin,
  upload.array("images", 8),
  uploadProductImages
);

export default router;
