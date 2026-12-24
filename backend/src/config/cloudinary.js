
import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

console.log("========== CLOUDINARY CONFIG CHECK ==========");
console.log("Cloud Name:", cloudName || "MISSING");
console.log("API Key present:", Boolean(apiKey));
console.log("API Secret present:", Boolean(apiSecret));
console.log("API Key length:", apiKey?.length || 0);
console.log("API Secret length:", apiSecret?.length || 0);
console.log("=============================================");

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

export default cloudinary;
