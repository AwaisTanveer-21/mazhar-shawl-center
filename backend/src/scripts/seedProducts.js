import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const sampleProducts = [
  {
    name: "Premium Winter Wool Shawl",
    description: "A warm and elegant wool shawl for the winter season.",
    category: "Wool Shawls",
    season: "winter",
    price: 3500,
    compareAtPrice: 4200,
    stock: 20,
    sku: "WIN-WOOL-001",
    material: "Wool",
    colors: ["Black", "Brown", "Grey"],
    isFeatured: true,
    images: [],
  },
  {
    name: "Classic Summer Cotton Shawl",
    description: "A lightweight and comfortable cotton shawl for summer.",
    category: "Cotton Shawls",
    season: "summer",
    price: 2200,
    stock: 15,
    sku: "SUM-COT-001",
    material: "Cotton",
    colors: ["White", "Beige", "Pink"],
    isFeatured: true,
    images: [],
  },
  {
    name: "Traditional Pashmina Shawl",
    description: "An elegant traditional-style shawl for special occasions.",
    category: "Pashmina Shawls",
    season: "winter",
    price: 5500,
    compareAtPrice: 6500,
    stock: 10,
    sku: "WIN-PASH-001",
    material: "Pashmina",
    colors: ["Maroon", "Black"],
    isFeatured: false,
    images: [],
  },
];

const seedProducts = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully.");

    for (const productData of sampleProducts) {
      const existingProduct = await Product.findOne({
        sku: productData.sku,
      });

      if (existingProduct) {
        console.log(`Already exists: ${productData.name}`);
        continue;
      }

      const product = await Product.create(productData);

      console.log(`Created: ${product.name}`);
    }

    console.log("Sample products seeding completed.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();