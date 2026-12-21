import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  agentFrontmatter, commandFrontmatter, findUnknownSettingsKeys, mcpJsonSchema, outputStyleFrontmatter,
  parseFrontmatter, pluginHooksFile, pluginManifest, ruleFrontmatter, settingsSchema, skillFrontmatter,
} from "../src/index.js";
import { EX } from "./helpers.js";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Associe chaque fichier d'exemple au schéma qui le valide, d'après son emplacement. */
function validatorFor(rel: string): ((x: unknown) => { success: boolean; error?: unknown }) | null {
  if (/(^|\/)settings(\.local)?\.json$|managed-settings\.json$/.test(rel)) return (x) => settingsSchema.safeParse(x);
  if (rel.endsWith(".mcp.json")) return (x) => mcpJsonSchema.safeParse(x);
  if (rel.endsWith("hooks/hooks.json")) return (x) => pluginHooksFile.safeParse(x);
  if (rel.endsWith(".claude-plugin/plugin.json")) return (x) => pluginManifest.safeParse(x);
  if (/\.claude\/agents\/.+\.md$/.test(rel)) return (x) => agentFrontmatter.safeParse(x);
  if (/\.claude\/skills\/.+\/SKILL\.md$/.test(rel)) return (x) => skillFrontmatter.safeParse(x);
  if (/\.claude\/commands\/.+\.md$/.test(rel)) return (x) => commandFrontmatter.safeParse(x);
  if (/\.claude\/rules\/.+\.md$/.test(rel)) return (x) => ruleFrontmatter.safeParse(x);
  if (rel.includes("output-styles/")) return (x) => outputStyleFrontmatter.safeParse(x);
  return null;
}

const files = walk(EX).map((p) => relative(EX, p));

describe("tous les fichiers d'exemples sont valides", () => {
  it("il y a des exemples", () => expect(files.length).toBeGreaterThan(15));
  it.each(files.filter((f) => validatorFor(f)))("%s", (rel) => {
    const raw = readFileSync(join(EX, rel), "utf8");
    const data = rel.endsWith(".json") ? JSON.parse(raw) : parseFrontmatter(raw).data;
    const res = validatorFor(rel)!(data);
    expect(res.success, JSON.stringify((res as any).error?.issues)).toBe(true);
  });
  it.each(files.filter((f) => /settings.*\.json$/.test(f)))("%s : aucune clé inconnue", (rel) => {
    expect(findUnknownSettingsKeys(JSON.parse(readFileSync(join(EX, rel), "utf8")))).toEqual([]);
  });
  it("les fichiers hors git sont bien nommés", () => {
    expect(existsSync(join(EX, "project/.claude/settings.local.json"))).toBe(true);
    expect(readFileSync(join(EX, "../.gitignore"), "utf8")).toContain(".claude/settings.local.json");
  });
  it(".worktreeinclude : un motif par ligne", () => {
    const lines = readFileSync(join(EX, "project/.worktreeinclude"), "utf8").split("\n").filter(Boolean);
    expect(lines).toEqual([".env.example", "config/local.yml"]);
  });
});
