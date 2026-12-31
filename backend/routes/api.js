import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { changePassword, currentAdmin, login, logout } from "../controllers/authController.js";
import { createCollectionController, createMessage, deleteMessage, getMessages, updateMessage } from "../controllers/collectionController.js";
import { getPortfolio, updatePortfolio } from "../controllers/portfolioController.js";
import { saveUpload } from "../controllers/uploadController.js";
import { requireAdmin } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { changePasswordSchema, contactSchema, educationSchema, interestSchema, loginSchema, messageUpdateSchema, portfolioSchema, projectSchema, skillSchema } from "../utils/schemas.js";
import { ContactMessage, Education, Interest, Project, Skill } from "../models/index.js";

const router = Router();
const writeOriginGuard = (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();
  if (req.get("X-Portfolio-Request") !== "1") return res.status(403).json({ message: "Request could not be verified." });
  next();
};
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-7", legacyHeaders: false });
const collectionSchemas = { skills: skillSchema, education: educationSchema, projects: projectSchema, interests: interestSchema };

router.use(writeOriginGuard);
router.post("/auth/login", authLimiter, validate(loginSchema), asyncHandler(login));
router.post("/auth/logout", logout);
router.get("/auth/me", requireAdmin, currentAdmin);
router.put("/auth/change-password", requireAdmin, validate(changePasswordSchema), asyncHandler(changePassword));

router.get("/portfolio", asyncHandler(getPortfolio));
router.put("/portfolio", requireAdmin, validate(portfolioSchema), asyncHandler(updatePortfolio));

for (const collection of ["skills", "education", "projects", "interests"]) {
  const controller = createCollectionController(collection);
  router.get(`/${collection}`, asyncHandler(controller.list));
  router.post(`/${collection}`, requireAdmin, validate(collectionSchemas[collection]), asyncHandler(controller.create));
  router.put(`/${collection}/:id`, requireAdmin, validate(collectionSchemas[collection]), asyncHandler(controller.update));
  router.delete(`/${collection}/:id`, requireAdmin, asyncHandler(controller.remove));
}

router.post("/contact", contactLimiter, validate(contactSchema), asyncHandler(createMessage));
router.get("/contact", requireAdmin, asyncHandler(getMessages));
router.put("/contact/:id", requireAdmin, validate(messageUpdateSchema), asyncHandler(updateMessage));
router.delete("/contact/:id", requireAdmin, asyncHandler(deleteMessage));

router.post("/uploads/:kind", requireAdmin, (req, res, next) => {
  if (!["profile", "cv", "project-image"].includes(req.params.kind)) return res.status(404).json({ message: "Upload type not found." });
  upload.single("file")(req, res, next);
}, asyncHandler(saveUpload));

router.get("/dashboard/stats", requireAdmin, asyncHandler(async (_req, res) => {
  const [projects, skills, education, interests, messages, unreadMessages, recentMessages] = await Promise.all([
    Project.countDocuments(), Skill.countDocuments(), Education.countDocuments(),
    Interest.countDocuments(), ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ read: false }),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).select("name email subject read createdAt")
  ]);
  res.json({ projects, skills, education, interests, messages, unreadMessages, recentMessages });
}));

export default router;
