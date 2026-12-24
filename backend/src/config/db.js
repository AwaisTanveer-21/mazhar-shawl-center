
import mongoose from "mongoose";

export default async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to backend/.env.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    dbName: "shawl_store",
  });

  console.log("MongoDB connected successfully.");
  console.log("Active database:", mongoose.connection.name);

  return mongoose.connection;
}
