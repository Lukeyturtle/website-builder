import { z } from "zod";

// A branded string for "this should render as an image upload field in the editor".
// Stored as a URL string in the content jsonb.
export const imageField = (description?: string) =>
  z
    .string()
    .url()
    .or(z.literal(""))
    .describe(`__image__${description ?? ""}`);

// Helpers for the FormRenderer to recognize semantic field types from `.describe()`.
export function fieldKind(description: string | undefined): "image" | "textarea" | "url" | "text" {
  if (!description) return "text";
  if (description.startsWith("__image__")) return "image";
  if (description.startsWith("__textarea__")) return "textarea";
  if (description.startsWith("__url__")) return "url";
  return "text";
}

export const textarea = (description?: string) =>
  z.string().describe(`__textarea__${description ?? ""}`);

export const url = (description?: string) =>
  z.string().url().or(z.literal("")).describe(`__url__${description ?? ""}`);

export function humanLabel(description: string | undefined, fallback: string) {
  if (!description) return fallback;
  const trimmed = description.replace(/^__\w+__/, "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}
