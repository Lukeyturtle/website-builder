import { z } from "zod";
import { imageField, textarea, url } from "@/lib/schemas";

export const projectSchema = z.object({
  title: z.string().min(1).describe("Project title"),
  description: textarea("Short description"),
  link: url("Project link (optional)"),
  image: imageField("Project image (optional)"),
});

export const minimalPortfolioSchema = z.object({
  hero: z.object({
    name: z.string().min(1).describe("Your name"),
    tagline: z.string().describe("Tagline"),
    avatar: imageField("Profile image"),
  }),
  about: z.object({
    heading: z.string().describe("Section heading"),
    body: textarea("Bio / about copy"),
  }),
  projects: z.object({
    heading: z.string().describe("Section heading"),
    items: z.array(projectSchema).describe("Projects"),
  }),
  contact: z.object({
    heading: z.string().describe("Section heading"),
    email: z.string().describe("Contact email"),
    twitter: url("X / Twitter URL"),
    github: url("GitHub URL"),
    linkedin: url("LinkedIn URL"),
  }),
});

export type MinimalPortfolioContent = z.infer<typeof minimalPortfolioSchema>;
