import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { connectDatabase } from "./config/db.js";
import { uploadDirectory } from "./config/uploads.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import apiRouter from "./routes/api.js";

const requiredEnvironment = ["MONGODB_URI", "JWT_SECRET", "FRONTEND_URL"];
const missing = requiredEnvironment.filter((key) => !process.env[key]);
if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
if (process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters.");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: process.env.FRONTEND_URL.split(",").map((origin) => origin.trim()),
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "X-Portfolio-Request"]
}));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use("/uploads", express.static(uploadDirectory, { dotfiles: "deny", index: false, maxAge: "7d" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", apiRouter);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
await connectDatabase();
app.listen(port, () => console.info(`Portfolio API listening on port ${port}`));
