import jwt from "jsonwebtoken";
import { Admin } from "../models/index.js";

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.portfolio_token;
    if (!token) return res.status(401).json({ message: "Authentication required." });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select("_id email role tokenVersion");
    if (!admin || admin.role !== "admin" || payload.tokenVersion !== admin.tokenVersion) return res.status(401).json({ message: "Authentication required." });
    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    }
    next(error);
  }
}
