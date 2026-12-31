import { z } from "zod";

const optionalUrl = z.string().trim().max(500).refine((value) => !value || /^https?:\/\//i.test(value) || value.startsWith("/uploads/"), "Enter a valid URL.");
const stringList = z.array(z.string().trim().min(1).max(80)).max(20).optional();

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200)
});
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(12, "Use at least 12 characters.").max(200)
});
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(5000)
});
export const portfolioSchema = z.object({
  fullName: z.string().trim().min(1).max(100).optional(),
  headline: z.string().trim().min(1).max(180).optional(),
  about: z.string().trim().min(1).max(3000).optional(),
  profileImage: optionalUrl.optional(),
  cvUrl: optionalUrl.optional(),
  socialLinks: z.object({
    github: optionalUrl.optional(),
    linkedin: optionalUrl.optional(),
    instagram: optionalUrl.optional(),
    email: z.union([z.string().trim().email().max(254), z.literal("")]).optional()
  }).optional()
});
export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().max(60).optional(),
  level: z.coerce.number().int().min(1).max(100).optional(),
  icon: z.string().trim().max(80).optional(),
  order: z.coerce.number().int().min(0).optional()
});
export const educationSchema = z.object({
  degree: z.string().trim().min(1).max(120),
  institution: z.string().trim().min(1).max(120),
  period: z.string().trim().max(60).optional(),
  description: z.string().trim().max(500).optional()
});
export const projectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional(),
  technologies: stringList,
  image: optionalUrl.optional(),
  githubUrl: optionalUrl.optional(),
  demoUrl: optionalUrl.optional(),
  placeholder: z.coerce.boolean().optional()
});
export const interestSchema = z.object({
  name: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(80).optional(),
  description: z.string().trim().max(240).optional()
});
export const messageUpdateSchema = z.object({ read: z.boolean() });

export function schemaForCollection(collection) {
  return { skills: skillSchema, education: educationSchema, projects: projectSchema, interests: interestSchema }[collection];
}
