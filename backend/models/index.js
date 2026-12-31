import mongoose from "mongoose";

const { Schema, model } = mongoose;

const adminSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin"], default: "admin" },
  tokenVersion: { type: Number, default: 0 }
}, { timestamps: true });

const portfolioSchema = new Schema({
  fullName: { type: String, default: "Sampada Khanal" },
  headline: { type: String, default: "IT Student | Aspiring QA Engineer | UI/UX Enthusiast" },
  about: { type: String, default: "I am a Bachelor of Information Technology student at Phoenix College of Management. I am passionate about Information Technology, software development, and creative problem-solving. I enjoy exploring new technologies, learning new skills, designing user-friendly interfaces, and understanding software quality. My goal is to continuously improve my technical knowledge and create meaningful digital experiences." },
  profileImage: { type: String, default: "" },
  cvUrl: { type: String, default: "" },
  socialLinks: {
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    instagram: { type: String, default: "" },
    email: { type: String, default: "" }
  }
}, { timestamps: true });

const skillSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, default: "Technology", trim: true, maxlength: 60 },
  level: { type: Number, min: 1, max: 100, default: undefined },
  icon: { type: String, default: "" },
  order: { type: Number, default: 0 }
}, { timestamps: true });

const educationSchema = new Schema({
  degree: { type: String, required: true, trim: true, maxlength: 120 },
  institution: { type: String, required: true, trim: true, maxlength: 120 },
  period: { type: String, default: "", maxlength: 60 },
  description: { type: String, default: "", maxlength: 500 }
}, { timestamps: true });

const projectSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: "", maxlength: 1000 },
  technologies: { type: [String], default: [] },
  image: { type: String, default: "" },
  githubUrl: { type: String, default: "" },
  demoUrl: { type: String, default: "" },
  placeholder: { type: Boolean, default: true }
}, { timestamps: true });

const interestSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  icon: { type: String, default: "" },
  description: { type: String, default: "", maxlength: 240 }
}, { timestamps: true });

const contactMessageSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  subject: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  read: { type: Boolean, default: false }
}, { timestamps: true });

export const Admin = model("Admin", adminSchema);
export const Portfolio = model("Portfolio", portfolioSchema);
export const Skill = model("Skill", skillSchema);
export const Education = model("Education", educationSchema);
export const Project = model("Project", projectSchema);
export const Interest = model("Interest", interestSchema);
export const ContactMessage = model("ContactMessage", contactMessageSchema);
