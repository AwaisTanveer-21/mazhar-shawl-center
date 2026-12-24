
import multer from "multer";

// Store images temporarily in memory.
const storage = multer.memoryStorage();

// Allow only supported image formats.
const fileFilter = (req, file, callback) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return callback(
      new Error("Only JPG, PNG and WEBP images are allowed.")
    );
  }

  callback(null, true);
};

// Configure image upload.
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per image
    files: 8, // Maximum 8 images per request
  },
});

export default upload;
