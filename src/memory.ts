import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { minimatch } from "minimatch";
import { parseFrontmatter } from "./frontmatter.js";
import { ruleFrontmatter, rulePaths } from "./schemas/rule.js";

export const MAX_IMPORT_DEPTH = 4;
export const MEMORY_MAX_LINES = 200;
export const MEMORY_MAX_BYTES = 25 * 1024;

/** Résout les imports `@chemin/fichier` (jusqu'à 4 niveaux, cycles ignorés). */
export function resolveImports(file: string, depth = 0, seen = new Set<string>()): string {
  const abs = resolve(file);
  if (seen.has(abs) || !existsSync(abs)) return "";
  seen.add(abs);
  const text = readFileSync(abs, "utf8");
  if (depth >= MAX_IMPORT_DEPTH) return text;
  return text.replace(/^@(\S+)\s*$/gm, (_m, p: string) => resolveImports(join(dirname(abs), p), depth + 1, seen));
}

/**
 * Fichiers de mémoire de projet chargés au lancement depuis `cwd` : on remonte les dossiers parents.
 * Dans un dossier : `CLAUDE.md` ou `.claude/CLAUDE.md`, puis `CLAUDE.local.md`.
 * `AGENTS.md` n'est lu que s'il n'y a aucun CLAUDE.md de projet.
 */
export function discoverMemoryFiles(cwd: string, root: string): string[] {
  const dirs: string[] = [];
  for (let d = resolve(cwd); ; d = dirname(d)) {
    dirs.unshift(d);
    if (d === resolve(root) || dirname(d) === d) break;
  }
  const found: string[] = [];
  for (const d of dirs) {
    const main = [join(d, "CLAUDE.md"), join(d, ".claude", "CLAUDE.md")].find(existsSync);
    const agents = join(d, "AGENTS.md");
    if (main) found.push(main);
    else if (existsSync(agents)) found.push(agents);
    const local = join(d, "CLAUDE.local.md");
    if (existsSync(local)) found.push(local);
  }
  return found;
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".md") ? [p] : [];
  });
}

/** Règles `.claude/rules/**\/*.md` : sans `paths` → toujours actives ; avec `paths` → si un fichier correspond. */
export function activeRules(projectRoot: string, touchedFiles: string[]): string[] {
  const rulesDir = join(projectRoot, ".claude", "rules");
  return walk(rulesDir).filter((f) => {
    const fm = ruleFrontmatter.parse(parseFrontmatter(readFileSync(f, "utf8")).data);
    const globs = rulePaths(fm);
    if (globs.length === 0) return true;
    return touchedFiles.some((t) => globs.some((g) => minimatch(relative(projectRoot, resolve(projectRoot, t)), g, { dot: true })));
  }).map((f) => relative(projectRoot, f));
}

/** MEMORY.md : 200 lignes ou 25 Ko chargés (le premier seuil atteint). */
export function truncateMemory(text: string): string {
  let out = text.split("\n").slice(0, MEMORY_MAX_LINES).join("\n");
  if (Buffer.byteLength(out) > MEMORY_MAX_BYTES) out = Buffer.from(out).subarray(0, MEMORY_MAX_BYTES).toString("utf8");
  return out;
}
