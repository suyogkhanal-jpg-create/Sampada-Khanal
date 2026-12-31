import fs from "node:fs";
import path from "node:path";

export const uploadDirectory = path.resolve(process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });
