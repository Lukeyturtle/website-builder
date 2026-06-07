import { z } from "zod";
import { textarea, url } from "@/lib/schemas";

export const jobSchema = z.object({
  company: z.string().min(1).describe("Company"),
  role: z.string().min(1).describe("Role / title"),
  period: z.string().describe("Dates (e.g. 2022 – Present)"),
  summary: textarea("What you did"),
});

export const linkSchema = z.object({
  label: z.string().describe("Label (e.g. Twitter)"),
  href: url("URL"),
});

export const singlePageResumeSchema = z.object({
  name: z.string().min(1).describe("Your name"),
  headline: z.string().describe("Headline (e.g. Software engineer)"),
  bio: textarea("Short bio"),
  experience: z.object({
    heading: z.string().describe("Section heading"),
    jobs: z.array(jobSchema).describe("Roles"),
  }),
  links: z.object({
    heading: z.string().describe("Section heading"),
    items: z.array(linkSchema).describe("Links"),
  }),
});

export type SinglePageResumeContent = z.infer<typeof singlePageResumeSchema>;
