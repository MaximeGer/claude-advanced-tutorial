import { describe, expect, it } from "vitest";
import { PLUGIN_DEFAULT_DIRS, pluginManifest } from "../src/index.js";
import { readJson } from "./helpers.js";

describe(".claude-plugin/plugin.json", () => {
  it("l'exemple est valide", () => expect(pluginManifest.safeParse(readJson("plugin/.claude-plugin/plugin.json")).success).toBe(true));
  it("seul `name` est obligatoire", () => expect(pluginManifest.safeParse({ name: "x" }).success).toBe(true));
  it("sans name : refusé", () => expect(pluginManifest.safeParse({ version: "1" }).success).toBe(false));
  it.each(["Mon Plugin", "UPPER", "a_b", "-a"])("nom non kebab-case refusé : %s", (n) => expect(pluginManifest.safeParse({ name: n }).success).toBe(false));
  it.each([
    "$schema", "displayName", "version", "description", "homepage", "license", "defaultEnabled",
  ])("métadonnée %s", (k) => {
    const v = k === "defaultEnabled" ? true : "x";
    expect(pluginManifest.safeParse({ name: "x", [k]: v }).success).toBe(true);
  });
  it("author en chaîne ou objet", () => {
    expect(pluginManifest.safeParse({ name: "x", author: "Moi" }).success).toBe(true);
    expect(pluginManifest.safeParse({ name: "x", author: { name: "Moi", email: "m@x.fr" } }).success).toBe(true);
  });
  it.each([
    "skills", "commands", "agents", "hooks", "mcpServers", "lspServers", "outputStyles", "workflows", "channels", "types", "userConfig", "experimental",
  ])("composant %s accepté", (k) => expect(pluginManifest.safeParse({ name: "x", [k]: "./path" }).success).toBe(true));
  it("champ inconnu refusé", () => expect(pluginManifest.safeParse({ name: "x", foo: 1 }).success).toBe(false));
  it("11 dossiers par défaut", () => expect(PLUGIN_DEFAULT_DIRS).toHaveLength(11));
});
