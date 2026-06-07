import { z } from "zod";
import { imageField, textarea } from "@/lib/schemas";

export const galleryItemSchema = z.object({
  caption: z.string().describe("Caption"),
  image: imageField("Image"),
});

export const galleryGridSchema = z.object({
  header: z.object({
    title: z.string().min(1).describe("Site title"),
    subtitle: z.string().describe("Subtitle"),
  }),
  gallery: z.object({
    items: z.array(galleryItemSchema).describe("Gallery items"),
  }),
  footer: z.object({
    text: textarea("Footer text"),
  }),
});

export type GalleryGridContent = z.infer<typeof galleryGridSchema>;
