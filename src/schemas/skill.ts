import { z } from "zod";
import { AGENT_EFFORT_LEVELS } from "../reference/settings-files.js";
import { hooksSchema } from "./hooks.js";
import { permissionRule } from "./settings.js";

const csvOrList = z.union([z.string(), z.array(z.string())]);

/**
 * `allowed-tools` / `disallowed-tools` : chaîne séparée par des espaces OU des virgules, ou liste YAML.
 * Les espaces et virgules À L'INTÉRIEUR des parenthèses font partie de la règle : `Bash(git add *) Bash(git commit *)` = 2 règles.
 */
export function parseToolList(value: string | string[]): string[] {
  if (Array.isArray(value)) return value.map((v) => v.trim()).filter(Boolean);
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of value) {
    if (ch === "(") depth++;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (depth === 0 && (ch === "," || /\s/.test(ch))) {
      if (cur) out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

const toolRules = csvOrList.superRefine((v, ctx) => {
  for (const rule of parseToolList(v)) {
    if (!permissionRule.safeParse(rule).success) ctx.addIssue({ code: "custom", message: `Règle d'outil invalide : ${rule}` });
  }
});

/** `.claude/skills/<nom>/SKILL.md`. */
export const skillFrontmatter = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  when_to_use: z.string().optional(),
  "argument-hint": z.string().optional(),
  arguments: csvOrList.optional(),
  /** true : lancement manuel seulement (le modèle ne l'invoque pas). */
  "disable-model-invocation": z.boolean().optional(),
  /** false : masqué du menu `/`. */
  "user-invocable": z.boolean().optional(),
  /** ACCORDE ces outils sans demander (n'en interdit aucun autre) pour la durée du skill. */
  "allowed-tools": toolRules.optional(),
  /** REFUSE ces outils tant que le skill est actif (comme une règle deny). */
  "disallowed-tools": toolRules.optional(),
  model: z.string().optional(),
  effort: z.enum(AGENT_EFFORT_LEVELS).optional(),
  /** `fork` : exécution dans un sous-agent ; `agent` précise lequel ; `background`. */
  context: z.literal("fork").optional(),
  agent: z.string().optional(),
  background: z.boolean().optional(),
  hooks: hooksSchema.optional(),
  paths: csvOrList.optional(),
  shell: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  license: z.string().optional(),
  compatibility: z.string().optional(),
}).strict();
export type SkillFrontmatter = z.infer<typeof skillFrontmatter>;

/** Ancien format `.claude/commands/*.md` : mêmes champs, sauf `name` et `paths`. */
export const commandFrontmatter = skillFrontmatter.omit({ name: true, paths: true });

export const SKILL_VARIABLES = [
  "$ARGUMENTS", "$ARGUMENTS[N]", "$N", "$nom", "${CLAUDE_SKILL_DIR}", "${CLAUDE_PROJECT_DIR}",
  "${CLAUDE_SESSION_ID}", "${CLAUDE_EFFORT}",
] as const;

/** Substitue $ARGUMENTS, $ARGUMENTS[N] et $N (indexés à partir de 0). `names` donne les `$nom`. */
export function renderSkillArguments(body: string, args: string[], names: string[] = []): string {
  let out = body.replace(/\$ARGUMENTS\[(\d+)\]/g, (_m, i: string) => args[Number(i)] ?? "");
  out = out.replace(/\$ARGUMENTS\b/g, args.join(" "));
  out = out.replace(/\$(\d+)\b/g, (_m, i: string) => args[Number(i)] ?? "");
  names.forEach((n, i) => {
    out = out.replace(new RegExp(`\\$${n}\\b`, "g"), args[i] ?? "");
  });
  return out;
}

/** `deploy.md` → `/deploy`. */
export const commandNameFromFile = (file: string) => "/" + file.replace(/\.md$/, "").split("/").pop();
