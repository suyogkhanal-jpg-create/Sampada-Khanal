import crypto from "node:crypto";
import multer from "multer";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Only JPEG, PNG, WebP images, and PDF files are accepted.");
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  }
});
