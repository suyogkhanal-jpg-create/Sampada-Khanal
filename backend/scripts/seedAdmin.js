import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { Admin, Education, Interest, Portfolio, Project, Skill } from "../models/index.js";

const defaultSkills = ["UI/UX Design", "Quality Assurance", "C Programming", "C++ Programming", "Java", "HTML", "CSS", "JavaScript"];
const defaultInterests = ["Information Technology", "Web Development", "UI/UX Design", "Software Testing", "Software Development", "Database Management", "New Technologies", "Digital Innovation"];

try {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before seeding.");
  if (process.env.ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("Set a JWT_SECRET with at least 32 characters.");
  await connectDatabase();
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email });
  if (existingAdmin) {
    console.info(`Admin ${email} already exists; credentials were not changed.`);
  } else {
    await Admin.create({ email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) });
    console.info(`Admin ${email} created.`);
  }

  await Portfolio.findOneAndUpdate({}, { $setOnInsert: { fullName: "Sampada Khanal" } }, { upsert: true, setDefaultsOnInsert: true });
  if (await Skill.countDocuments() === 0) await Skill.insertMany(defaultSkills.map((name, order) => ({ name, order, category: "Technology" })));
  if (await Education.countDocuments() === 0) await Education.create({ degree: "Bachelor of Information Technology", institution: "Phoenix College of Management", period: "" });
  if (await Interest.countDocuments() === 0) await Interest.insertMany(defaultInterests.map((name) => ({ name })));
  if (await Project.countDocuments() === 0) {
    await Project.create({
      title: "Your next project",
      description: "Example placeholder — replace this card with a real project from the admin dashboard.",
      technologies: ["Add your technologies"],
      placeholder: true
    });
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
