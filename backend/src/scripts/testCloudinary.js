
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import path from "node:path";
import { fileURLToPath } from "node:url";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  api_key: process.env.CLOUDINARY_API_KEY?.trim(),
  api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
});

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const imagePath = path.join(currentDirectory, "as.jpg");

const testUpload = async () => {
  try {
    console.log("Testing Cloudinary SDK upload...");

    const result = await cloudinary.uploader.upload(imagePath, {
      folder: "shawl-store/products",
      resource_type: "image",
    });

    console.log("SDK upload successful!");
    console.log("Image URL:", result.secure_url);
    console.log("Public ID:", result.public_id);
  } catch (error) {
    console.error("SDK upload failed:", error.message);
    console.error("HTTP Code:", error.http_code);
  }
};

testUpload();
