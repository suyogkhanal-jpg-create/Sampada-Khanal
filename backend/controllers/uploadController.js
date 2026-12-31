import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import mongoose from "mongoose";
import { fileTypeFromBuffer } from "file-type";
import { uploadDirectory } from "../config/uploads.js";
import { Portfolio, Project } from "../models/index.js";

export async function saveUpload(req, res) {
  if (!req.file) return res.status(400).json({ message: "Choose a file to upload." });
  const detected = await fileTypeFromBuffer(req.file.buffer);
  const allowedTypes = req.params.kind === "cv"
    ? new Set(["application/pdf"])
    : new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!detected || !allowedTypes.has(detected.mime) || detected.mime !== req.file.mimetype) {
    return res.status(400).json({ message: req.params.kind === "cv" ? "CV uploads must be valid PDF files." : "Upload a valid JPEG, PNG, or WebP image." });
  }
  if (req.params.kind === "project-image" && !mongoose.isValidObjectId(req.body.projectId)) {
    return res.status(400).json({ message: "Choose a valid project before uploading its image." });
  }

  const filename = `${crypto.randomUUID()}.${detected.ext}`;
  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.writeFile(path.join(uploadDirectory, filename), req.file.buffer, { flag: "wx" });
  const url = `/uploads/${filename}`;
  try {
    if (req.params.kind === "profile" || req.params.kind === "cv") {
      const field = req.params.kind === "profile" ? "profileImage" : "cvUrl";
      const previous = await Portfolio.findOne().select(field).lean();
      const portfolio = await Portfolio.findOneAndUpdate({}, { $set: { [field]: url } }, { new: true, upsert: true, setDefaultsOnInsert: true });
      removeReplacedUpload(previous?.[field], url);
      return res.json({ url, portfolio });
    }

    const previous = await Project.findById(req.body.projectId).select("image").lean();
    if (!previous) {
      await fs.unlink(path.join(uploadDirectory, filename));
      return res.status(404).json({ message: "Project not found." });
    }
    const project = await Project.findByIdAndUpdate(req.body.projectId, { $set: { image: url } }, { new: true });
    removeReplacedUpload(previous.image, url);
    return res.json({ url, project });
  } catch (error) {
    removeReplacedUpload(url, null);
    throw error;
  }
}

function removeReplacedUpload(previousUrl, currentUrl) {
  if (!previousUrl || previousUrl === currentUrl || !previousUrl.startsWith("/uploads/")) return;
  fs.unlink(path.join(uploadDirectory, path.basename(previousUrl))).catch((error) => {
    if (error.code !== "ENOENT") console.error("Could not remove replaced upload:", error);
  });
}
