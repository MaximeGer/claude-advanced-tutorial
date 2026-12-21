import { z } from "zod";

/** `.claude/rules/**\/*.md` : un seul champ lu, `paths` (tableau de globs conseillé ; chaîne séparée par des virgules tolérée par Claude Code mais refusée par la validation de VS Code). */
export const ruleFrontmatter = z.object({
  paths: z.union([z.string(), z.array(z.string())]).optional(),
}).passthrough();

export function rulePaths(fm: z.infer<typeof ruleFrontmatter>): string[] {
  if (!fm.paths) return [];
  const list = Array.isArray(fm.paths) ? fm.paths : fm.paths.split(",");
  return list.map((p) => p.trim()).filter(Boolean);
}
