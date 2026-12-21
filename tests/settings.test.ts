import { describe, expect, it } from "vitest";
import {
  PERMISSION_MODES, EFFORT_LEVELS, SETTINGS_LAYERS, SETTINGS_KEYS_BY_THEME, ALL_SETTINGS_KEYS,
  findUnknownSettingsKeys, mergeSettings, settingsSchema, permissionRule,
} from "../src/index.js";
import { readJson } from "./helpers.js";

describe("settings.json : schéma", () => {
  it.each(PERMISSION_MODES)("accepte permissions.defaultMode = %s", (m) => {
    expect(settingsSchema.safeParse({ permissions: { defaultMode: m } }).success).toBe(true);
  });
  it("rejette un defaultMode inconnu", () => {
    expect(settingsSchema.safeParse({ permissions: { defaultMode: "yolo" } }).success).toBe(false);
  });
  it.each(EFFORT_LEVELS)("accepte effortLevel = %s", (e) => {
    expect(settingsSchema.safeParse({ effortLevel: e }).success).toBe(true);
  });
  it("rejette effortLevel = max (réservé aux sous-agents et skills)", () => {
    expect(settingsSchema.safeParse({ effortLevel: "max" }).success).toBe(false);
  });
  it("fallbackModel accepte une chaîne ou une liste", () => {
    expect(settingsSchema.safeParse({ fallbackModel: "haiku" }).success).toBe(true);
    expect(settingsSchema.safeParse({ fallbackModel: ["haiku", "sonnet"] }).success).toBe(true);
  });
  it("availableModels doit être une liste", () => {
    expect(settingsSchema.safeParse({ availableModels: "sonnet" }).success).toBe(false);
  });
  it("env : valeurs en chaînes uniquement", () => {
    expect(settingsSchema.safeParse({ env: { A: 1 } }).success).toBe(false);
  });
  it.each(["Bash", "Bash(npm run test:*)", "Read(./.env)", "mcp__srv__outil", "WebFetch(domain:example.com)"])(
    "règle de permission valide : %s", (r) => expect(permissionRule.safeParse(r).success).toBe(true));
  it.each(["", "(oops)", "Bash()", "1Bash"])("règle de permission invalide : %j", (r) =>
    expect(permissionRule.safeParse(r).success).toBe(false));
});

describe("settings.json : index des clés", () => {
  it("reconnaît toutes les clés de l'index", () => {
    const obj = Object.fromEntries(ALL_SETTINGS_KEYS.map((k) => [k.split(".")[0]!, true]));
    expect(findUnknownSettingsKeys(obj)).toEqual([]);
  });
  it("détecte une faute de frappe", () => {
    expect(findUnknownSettingsKeys({ modle: "x", model: "y", permisions: {} })).toEqual(["modle", "permisions"]);
  });
  it("tolère $schema", () => expect(findUnknownSettingsKeys({ $schema: "x" })).toEqual([]));
  it("l'index ne contient pas de doublon", () => {
    expect(new Set(ALL_SETTINGS_KEYS).size).toBe(ALL_SETTINGS_KEYS.length);
  });
  it.each(Object.entries(SETTINGS_KEYS_BY_THEME))("thème %s non vide", (_t, keys) => expect(keys.length).toBeGreaterThan(0));
  it("les clés sandbox sont préfixées", () => {
    expect(SETTINGS_KEYS_BY_THEME.Sandbox!.every((k) => k.startsWith("sandbox."))).toBe(true);
  });
});

describe("priorité des réglages", () => {
  it("ordre : managed > cli > local > project > user", () => {
    expect(SETTINGS_LAYERS).toEqual(["managed", "cli", "local", "project", "user"]);
  });
  it("une valeur scalaire vient de la couche la plus forte", () => {
    const m = mergeSettings({ user: { model: "u" }, project: { model: "p" }, local: { model: "l" } });
    expect(m.model).toBe("l");
    expect(mergeSettings({ user: { model: "u" }, project: { model: "p" } }).model).toBe("p");
    expect(mergeSettings({ user: { model: "u" }, project: { model: "p" }, local: { model: "l" }, cli: { model: "c" }, managed: { model: "m" } }).model).toBe("m");
  });
  it("les listes permissions.allow se cumulent au lieu de s'écraser", () => {
    const m = mergeSettings({
      user: { permissions: { allow: ["A", "B"] } },
      project: { permissions: { allow: ["B", "C"] } },
    }) as { permissions: { allow: string[] } };
    expect(m.permissions.allow).toEqual(["A", "B", "C"]);
  });
  it("les objets sont fusionnés récursivement (env)", () => {
    const m = mergeSettings({ project: { env: { A: "1", B: "2" } }, local: { env: { B: "3" } } }) as { env: Record<string, string> };
    expect(m.env).toEqual({ A: "1", B: "3" });
  });
  it("couche manquante ignorée", () => expect(mergeSettings({})).toEqual({}));

  it("exemples réels : merge des 4 fichiers du dépôt", () => {
    const merged = mergeSettings({
      managed: readJson("managed/managed-settings.json"),
      local: readJson("project/.claude/settings.local.json"),
      project: readJson("project/.claude/settings.json"),
      user: readJson("user/.claude/settings.json"),
    }) as any;
    expect(merged.model).toBe("sonnet"); // managed l'emporte sur local (opus), project (sonnet) et user (opus)
    expect(merged.language).toBe("français"); // seulement dans user
    expect(merged.permissions.defaultMode).toBe("default"); // local écrase project (acceptEdits)
    expect(merged.permissions.deny).toEqual(expect.arrayContaining(["Bash(curl:*)", "Read(./.env)", "Bash(rm -rf:*)"]));
    expect(settingsSchema.safeParse(merged).success).toBe(true);
  });
});
