import { z } from "zod";

/** `output-styles/*.md` : champs name, description, keep-coding-instructions, force-for-plugin. */
export const outputStyleFrontmatter = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  "keep-coding-instructions": z.boolean().optional(),
  "force-for-plugin": z.boolean().optional(),
}).strict();
