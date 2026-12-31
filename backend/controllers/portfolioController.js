import { Education, Interest, Portfolio, Project, Skill } from "../models/index.js";

export async function getPortfolio(_req, res) {
  const [portfolio, skills, education, projects, interests] = await Promise.all([
    Portfolio.findOne().lean(),
    Skill.find().sort({ order: 1, createdAt: 1 }).lean(),
    Education.find().sort({ createdAt: 1 }).lean(),
    Project.find().sort({ createdAt: -1 }).lean(),
    Interest.find().sort({ createdAt: 1 }).lean()
  ]);
  res.json({
    portfolio: portfolio || {
      fullName: "Sampada Khanal",
      headline: "IT Student | Aspiring QA Engineer | UI/UX Enthusiast",
      about: "I am a Bachelor of Information Technology student at Phoenix College of Management. I am passionate about Information Technology, software development, and creative problem-solving. I enjoy exploring new technologies, learning new skills, designing user-friendly interfaces, and understanding software quality. My goal is to continuously improve my technical knowledge and create meaningful digital experiences.",
      profileImage: "",
      cvUrl: "",
      socialLinks: {}
    },
    skills,
    education,
    projects,
    interests
  });
}

export async function updatePortfolio(req, res) {
  const portfolio = await Portfolio.findOneAndUpdate({}, { $set: req.validatedBody }, {
    new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true
  });
  res.json({ portfolio });
}
