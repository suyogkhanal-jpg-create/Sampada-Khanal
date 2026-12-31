import fs from "node:fs/promises";
import path from "node:path";
import { uploadDirectory } from "../config/uploads.js";
import { ContactMessage, Education, Interest, Project, Skill } from "../models/index.js";
import { schemaForCollection } from "../utils/schemas.js";

const models = { skills: Skill, education: Education, projects: Project, interests: Interest };

export function createCollectionController(collection) {
  const Model = models[collection];
  const schema = schemaForCollection(collection);
  const recordName = { skills: "skill", education: "education", projects: "project", interests: "interest" }[collection];
  return {
    list: async (_req, res) => res.json({ [collection]: await Model.find().sort({ order: 1, createdAt: -1 }) }),
    create: async (req, res) => {
      const record = await Model.create(schema.parse(req.body));
      res.status(201).json({ [recordName]: record });
    },
    update: async (req, res) => {
      const data = schema.parse(req.body);
      const record = await Model.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
      if (!record) return res.status(404).json({ message: "Record not found." });
      res.json({ [recordName]: record });
    },
    remove: async (req, res) => {
      const record = await Model.findById(req.params.id);
      if (!record) return res.status(404).json({ message: "Record not found." });
      await record.deleteOne();
      if (collection === "projects" && record.image?.startsWith("/uploads/")) {
        fs.unlink(path.join(uploadDirectory, path.basename(record.image))).catch((error) => {
          if (error.code !== "ENOENT") console.error("Could not remove deleted project image:", error);
        });
      }
      res.status(204).end();
    }
  };
}

export async function getMessages(req, res) {
  const query = req.query.search?.trim();
  const filter = query ? {
    $or: ["name", "email", "subject", "message"].map((field) => ({ [field]: { $regex: escapeRegex(query), $options: "i" } }))
  } : {};
  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ messages });
}

export async function createMessage(req, res) {
  const message = await ContactMessage.create(req.validatedBody);
  res.status(201).json({ message: "Thanks for reaching out. Your message has been sent.", id: message.id });
}

export async function updateMessage(req, res) {
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { $set: req.validatedBody }, { new: true, runValidators: true });
  if (!message) return res.status(404).json({ message: "Message not found." });
  res.json({ message });
}

export async function deleteMessage(req, res) {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) return res.status(404).json({ message: "Message not found." });
  res.status(204).end();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
