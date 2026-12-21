import { execFileSync, spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { ALL_CLI_FLAGS, CLI_DEPRECATED_FLAGS, CLI_FLAGS_BY_CATEGORY, CLI_SHORT_FLAGS, ENV_VARS, classifyFlag } from "../src/index.js";

describe("arguments CLI : référentiel", () => {
  it("aucun doublon", () => expect(new Set(ALL_CLI_FLAGS).size).toBe(ALL_CLI_FLAGS.length));
  it.each(Object.entries(CLI_FLAGS_BY_CATEGORY))("catégorie %s : tous les arguments commencent par --", (_c, flags) => {
    expect(flags.every((f) => f.startsWith("--"))).toBe(true);
  });
  it.each(Object.entries(CLI_SHORT_FLAGS))("alias %s → %s existe", (_s, long) => expect(ALL_CLI_FLAGS).toContain(long));
  it("les obsolètes existent dans le référentiel", () => {
    for (const f of CLI_DEPRECATED_FLAGS) expect(ALL_CLI_FLAGS).toContain(f);
  });
  it("classifyFlag normalise -p et gère --flag=valeur", () => {
    expect(classifyFlag("-p")).toEqual({ flag: "--print" });
    expect(classifyFlag("--model=opus")).toEqual({ flag: "--model" });
    expect(classifyFlag("--modle")).toEqual({ unknown: "--modle" });
  });
  it("variables d'environnement documentées", () => {
    expect(ENV_VARS).toHaveProperty("ANTHROPIC_API_KEY");
    expect(Object.keys(ENV_VARS).every((k) => /^[A-Z][A-Z0-9_]+$/.test(k))).toBe(true);
  });
});

/**
 * Vérification croisée avec le binaire installé : chaque argument visible dans `claude --help`
 * doit être connu du référentiel. Ignoré si `claude` n'est pas installé (ex. CI).
 */
const claudeInstalled = spawnSync("claude", ["--version"]).status === 0;
describe.skipIf(!claudeInstalled)("arguments CLI : cohérence avec `claude --help` local", () => {
  const help = claudeInstalled ? execFileSync("claude", ["--help"], { encoding: "utf8" }) : "";
  const inHelp = [...new Set([...help.matchAll(/^\s+(?:-\w, )?(--[a-zA-Z][\w-]*)/gm)].map((m) => m[1]!))];
  it("`claude --help` expose des arguments", () => expect(inHelp.length).toBeGreaterThan(20));
  // Ces options existent dans le binaire mais pas (encore) dans le doc source : liste connue, à compléter.
  const NOT_IN_DOC = new Set(["--help", "--brief", "--file"]);
  it("tous les arguments de l'aide sont dans le référentiel (ou la liste connue)", () => {
    const missing = inHelp.filter((f) => !ALL_CLI_FLAGS.includes(f) && !NOT_IN_DOC.has(f));
    expect(missing).toEqual([]);
  });
});
