
import cloudinary from "../config/cloudinary.js";

// Reusable Cloudinary upload function.
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "shawl-store/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          imageUrl: result.secure_url,
          publicId: result.public_id,
          format: result.format,
          width: result.width,
          height: result.height,
        });
      }
    );

    stream.end(file.buffer);
  });
};

// Upload one product image.
export const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
    }

    const result = await uploadToCloudinary(req.file);

    return res.status(201).json({
      success: true,
      message: "Product image uploaded successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Upload multiple product images.
export const uploadProductImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    const uploadResults = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file))
    );

    return res.status(201).json({
      success: true,
      message: "Product images uploaded successfully.",
      count: uploadResults.length,
      data: uploadResults,
    });
  } catch (error) {
    next(error);
  }
};
