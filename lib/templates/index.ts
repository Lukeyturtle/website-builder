import { z } from "zod";
import type { TemplateDefinition } from "./types";

import { minimalPortfolioSchema } from "./minimal-portfolio/schema";
import { minimalPortfolioDefault } from "./minimal-portfolio/default";
import { MinimalPortfolioTemplate } from "./minimal-portfolio/Template";

import { galleryGridSchema } from "./gallery-grid/schema";
import { galleryGridDefault } from "./gallery-grid/default";
import { GalleryGridTemplate } from "./gallery-grid/Template";

import { singlePageResumeSchema } from "./single-page-resume/schema";
import { singlePageResumeDefault } from "./single-page-resume/default";
import { SinglePageResumeTemplate } from "./single-page-resume/Template";

// Registry. Keys here are the `template_id` stored in sites.template_id.
export const TEMPLATES = {
  "minimal-portfolio": {
    id: "minimal-portfolio",
    name: "Minimal portfolio",
    description: "Hero, about, project grid, contact links. Best for designers & developers.",
    thumbnail: "/templates/minimal-portfolio.svg",
    schema: minimalPortfolioSchema,
    defaultContent: minimalPortfolioDefault,
    Component: MinimalPortfolioTemplate,
  },
  "gallery-grid": {
    id: "gallery-grid",
    name: "Gallery grid",
    description: "Image-forward grid for photographers and visual artists.",
    thumbnail: "/templates/gallery-grid.svg",
    schema: galleryGridSchema,
    defaultContent: galleryGridDefault,
    Component: GalleryGridTemplate,
  },
  "single-page-resume": {
    id: "single-page-resume",
    name: "Single-page résumé",
    description: "Classic serif résumé with experience and links.",
    thumbnail: "/templates/single-page-resume.svg",
    schema: singlePageResumeSchema,
    defaultContent: singlePageResumeDefault,
    Component: SinglePageResumeTemplate,
  },
} as const satisfies Record<string, TemplateDefinition>;

export type TemplateId = keyof typeof TEMPLATES;

export function getTemplate(id: string): TemplateDefinition | null {
  return (TEMPLATES as Record<string, TemplateDefinition>)[id] ?? null;
}

export function listTemplates(): TemplateDefinition[] {
  return Object.values(TEMPLATES);
}

// Validates and parses persisted content against the template's schema, falling back to defaults
// for missing keys (best-effort, so an evolving schema doesn't render an existing site as blank).
export function parseContent(templateId: string, content: unknown) {
  const t = getTemplate(templateId);
  if (!t) return null;
  const result = t.schema.safeParse(content);
  if (result.success) return result.data;
  // Soft fallback: merge with defaults using z.deepPartial
  const partial = (t.schema as unknown as z.ZodObject<z.ZodRawShape>)
    .deepPartial()
    .safeParse(content);
  if (partial.success) {
    return deepMerge(t.defaultContent as Record<string, unknown>, partial.data as Record<string, unknown>);
  }
  return t.defaultContent;
}

function deepMerge<T extends Record<string, unknown>>(base: T, patch: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      typeof out[k] === "object" &&
      out[k] !== null &&
      !Array.isArray(out[k])
    ) {
      out[k] = deepMerge(out[k] as Record<string, unknown>, v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out as T;
}
