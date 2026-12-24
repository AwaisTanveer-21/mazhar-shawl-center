// Vercel serverless entry point.
// Keep this separate from src/server.js: Vercel manages the HTTP server.
import "dotenv/config";
import app from "../src/app.js";

export default app;
