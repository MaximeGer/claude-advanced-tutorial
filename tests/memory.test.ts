import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MAX_IMPORT_DEPTH, activeRules, discoverMemoryFiles, parseFrontmatter, resolveImports, rulePaths, ruleFrontmatter, truncateMemory,
} from "../src/index.js";
import { EX, readMd } from "./helpers.js";

const P = join(EX, "project");

describe("CLAUDE.md : découverte", () => {
  it("concatène les dossiers parents puis le dossier courant, avec CLAUDE.local.md", () => {
    const files = discoverMemoryFiles(join(P, "packages/api"), P).map((f) => f.replace(P, ""));
    expect(files).toEqual(["/CLAUDE.md", "/CLAUDE.local.md", "/packages/api/CLAUDE.md"]);
  });
  it("depuis la racine : pas de fichier de sous-dossier (chargé à la demande)", () => {
    expect(discoverMemoryFiles(P, P).map((f) => f.replace(P, ""))).toEqual(["/CLAUDE.md", "/CLAUDE.local.md"]);
  });
  it("accepte ./.claude/CLAUDE.md", () => {
    const d = mkdtempSync(join(tmpdir(), "cc-"));
    mkdirSync(join(d, ".claude"));
    writeFileSync(join(d, ".claude/CLAUDE.md"), "x");
    expect(discoverMemoryFiles(d, d)).toEqual([join(d, ".claude/CLAUDE.md")]);
  });
  it("AGENTS.md seulement s'il n'y a aucun CLAUDE.md", () => {
    const d = mkdtempSync(join(tmpdir(), "cc-"));
    writeFileSync(join(d, "AGENTS.md"), "a");
    expect(discoverMemoryFiles(d, d)).toEqual([join(d, "AGENTS.md")]);
    writeFileSync(join(d, "CLAUDE.md"), "c");
    expect(discoverMemoryFiles(d, d)).toEqual([join(d, "CLAUDE.md")]);
  });
});

describe("CLAUDE.md : imports @chemin", () => {
  it("résout les imports en cascade", () => {
    const out = resolveImports(join(P, "CLAUDE.md"));
    expect(out).toContain("Indentation : 2 espaces");
    expect(out).toContain("Fin de chaîne");
  });
  it(`limite de ${MAX_IMPORT_DEPTH} niveaux`, () => {
    const d = mkdtempSync(join(tmpdir(), "cc-"));
    for (let i = 0; i < 7; i++) writeFileSync(join(d, `f${i}.md`), `niveau${i}\n@f${i + 1}.md\n`);
    writeFileSync(join(d, "f7.md"), "niveau7\n");
    const out = resolveImports(join(d, "f0.md"));
    expect(out).toContain("niveau4"); // f0 + 4 niveaux d'import
    expect(out).not.toContain("niveau5");
  });
  it("un import circulaire ne boucle pas", () => {
    const d = mkdtempSync(join(tmpdir(), "cc-"));
    writeFileSync(join(d, "a.md"), "A\n@b.md\n");
    writeFileSync(join(d, "b.md"), "B\n@a.md\n");
    expect(resolveImports(join(d, "a.md"))).toBe("A\nB\n");
  });
  it("import manquant → vide", () => {
    const d = mkdtempSync(join(tmpdir(), "cc-"));
    writeFileSync(join(d, "a.md"), "A\n@absent.md\n");
    expect(resolveImports(join(d, "a.md"))).toBe("A\n");
  });
});

describe("règles .claude/rules", () => {
  it("paths en liste", () => expect(rulePaths(ruleFrontmatter.parse(readMd("project/.claude/rules/typescript.md").data))).toEqual(["**/*.ts", "**/*.tsx"]));
  it("paths en tableau (docs.md)", () => {
    expect(rulePaths(ruleFrontmatter.parse(readMd("project/.claude/rules/docs.md").data))).toEqual(["docs/**/*.md", "README.md"]);
  });
  it("paths en chaîne séparée par des virgules (forme tolérée par Claude Code, refusée par la validation de VS Code)", () => {
    expect(rulePaths({ paths: "docs/**/*.md, README.md" })).toEqual(["docs/**/*.md", "README.md"]);
  });
  it("sans paths : liste vide (toujours active)", () => expect(rulePaths({})).toEqual([]));
  it("sans fichier concerné : seules les règles sans `paths` sont actives", () => {
    expect(activeRules(P, [])).toEqual([".claude/rules/general.md"]);
  });
  it("un fichier .ts active la règle TypeScript", () => {
    expect(activeRules(P, ["src/a.ts"]).sort()).toEqual([".claude/rules/general.md", ".claude/rules/typescript.md"]);
  });
  it("un fichier docs/*.md active la règle docs", () => {
    expect(activeRules(P, ["docs/style.md"])).toContain(".claude/rules/docs.md");
  });
});

describe("MEMORY.md", () => {
  it("coupe à 200 lignes", () => {
    const text = Array.from({ length: 300 }, (_, i) => `l${i}`).join("\n");
    expect(truncateMemory(text).split("\n")).toHaveLength(200);
  });
  it("coupe à 25 Ko", () => {
    const text = Array.from({ length: 100 }, () => "x".repeat(500)).join("\n");
    expect(Buffer.byteLength(truncateMemory(text))).toBeLessThanOrEqual(25 * 1024);
  });
  it("texte court inchangé", () => expect(truncateMemory("a\nb")).toBe("a\nb"));
});

describe("frontmatter YAML", () => {
  it("sépare l'en-tête et le corps", () => {
    const p = parseFrontmatter("---\na: 1\n---\ncorps");
    expect(p).toMatchObject({ data: { a: 1 }, body: "corps", hasFrontmatter: true });
  });
  it("sans en-tête", () => expect(parseFrontmatter("juste du texte")).toMatchObject({ hasFrontmatter: false, body: "juste du texte" }));
  it("en-tête non objet → erreur", () => expect(() => parseFrontmatter("---\n- a\n- b\n---\nx")).toThrow());
});
