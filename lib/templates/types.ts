import type { ComponentType } from "react";
import type { z, ZodType } from "zod";

export type TemplateDefinition<S extends ZodType = ZodType> = {
  id: string;
  name: string;
  description: string;
  thumbnail: string; // path under /public
  schema: S;
  defaultContent: z.infer<S>;
  Component: ComponentType<{ content: z.infer<S> }>;
};
