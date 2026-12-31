import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Admin } from "../models/index.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
  path: "/",
  maxAge: 24 * 60 * 60 * 1000
});

export async function login(req, res) {
  const { email, password } = req.validatedBody;
  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  const token = jwt.sign({ sub: admin.id, role: admin.role, tokenVersion: admin.tokenVersion }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
  res.cookie("portfolio_token", token, cookieOptions());
  res.json({ admin: { id: admin.id, email: admin.email } });
}

export function logout(_req, res) {
  res.clearCookie("portfolio_token", { ...cookieOptions(), maxAge: undefined });
  res.status(204).end();
}

export function currentAdmin(req, res) {
  res.json({ admin: { id: req.admin.id, email: req.admin.email } });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.validatedBody;
  const admin = await Admin.findById(req.admin.id);
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    return res.status(400).json({ message: "Current password is incorrect." });
  }
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  admin.tokenVersion += 1;
  await admin.save();
  res.json({ message: "Password updated. Sign in again using your new password." });
}
