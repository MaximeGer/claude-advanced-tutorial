import { describe, expect, it } from "vitest";
import { BLOCKING_EVENTS, HOOK_EVENTS, HOOK_TYPES, hookSchema, hooksSchema, interpretExitCode, pluginHooksFile } from "../src/index.js";
import { readJson } from "./helpers.js";

const group = (hook: unknown) => [{ matcher: "*", hooks: [hook] }];

describe("hooks : événements", () => {
  it("35 événements, sans doublon", () => {
    expect(HOOK_EVENTS).toHaveLength(35);
    expect(new Set(HOOK_EVENTS).size).toBe(35);
  });
  it.each(HOOK_EVENTS)("accepte un hook command sur %s", (ev) => {
    expect(hooksSchema.safeParse({ [ev]: group({ type: "command", command: "echo" }) }).success).toBe(true);
  });
  it("rejette un événement inconnu", () => {
    expect(hooksSchema.safeParse({ PreToolUsee: group({ type: "command", command: "x" }) }).success).toBe(false);
  });
  it("les événements bloquants sont tous des événements connus", () => {
    for (const e of BLOCKING_EVENTS) expect(HOOK_EVENTS).toContain(e);
  });
});

describe("hooks : types et arguments propres", () => {
  it("5 types", () => expect(HOOK_TYPES).toEqual(["command", "http", "mcp_tool", "prompt", "agent"]));
  it.each([
    ["command", { type: "command", command: "x", args: ["a"], async: true, asyncRewake: true, shell: "bash", onFailure: "ignore" }],
    ["http", { type: "http", url: "https://a.b/c", headers: { A: "b" }, allowedEnvVars: ["X"], onFailure: "ignore" }],
    ["mcp_tool", { type: "mcp_tool", server: "s", tool: "t", input: { a: 1 }, onFailure: "ignore" }],
    ["prompt", { type: "prompt", prompt: "p", model: "haiku" }],
    ["agent", { type: "agent", prompt: "p", model: "haiku" }],
  ])("type %s : tous ses arguments propres passent", (_t, hook) => expect(hookSchema.safeParse(hook).success).toBe(true));

  it.each([
    ["command sans command", { type: "command" }],
    ["http sans url", { type: "http" }],
    ["http avec url invalide", { type: "http", url: "pas une url" }],
    ["mcp_tool sans tool", { type: "mcp_tool", server: "s" }],
    ["prompt sans prompt", { type: "prompt" }],
    ["argument d'un autre type (url sur command)", { type: "command", command: "x", url: "https://a.b" }],
    ["type inconnu", { type: "shell", command: "x" }],
  ])("rejette : %s", (_n, hook) => expect(hookSchema.safeParse(hook).success).toBe(false));

  it.each(["if", "timeout", "statusMessage", "once"] as const)("champ commun %s accepté par chaque type", (field) => {
    const v = field === "timeout" ? 5 : field === "once" ? true : "x";
    for (const base of [
      { type: "command", command: "x" }, { type: "http", url: "https://a.b" },
      { type: "mcp_tool", server: "s", tool: "t" }, { type: "prompt", prompt: "p" }, { type: "agent", prompt: "p" },
    ]) expect(hookSchema.safeParse({ ...base, [field]: v }).success).toBe(true);
  });
  it("timeout doit être positif", () => {
    expect(hookSchema.safeParse({ type: "command", command: "x", timeout: 0 }).success).toBe(false);
  });
  it("un groupe de hooks ne peut pas être vide", () => {
    expect(hooksSchema.safeParse({ Stop: [{ hooks: [] }] }).success).toBe(false);
  });
});

describe("hooks : codes de sortie", () => {
  it.each(HOOK_EVENTS)("0 = succès sur %s", (e) => expect(interpretExitCode(e, 0)).toBe("success"));
  it.each([...BLOCKING_EVENTS])("2 = blocage sur %s", (e) => expect(interpretExitCode(e, 2)).toBe("block"));
  it("2 ne bloque pas un événement non bloquant", () => expect(interpretExitCode("SessionEnd", 2)).toBe("non-blocking-error"));
  it.each([1, 3, 127, 255])("%i = erreur non bloquante", (c) => expect(interpretExitCode("PreToolUse", c)).toBe("non-blocking-error"));
});

describe("hooks : fichier de plugin", () => {
  it("hooks/hooks.json de l'exemple est valide", () => {
    expect(pluginHooksFile.safeParse(readJson("plugin/hooks/hooks.json")).success).toBe(true);
  });
  it("exige la clé racine `hooks`", () => {
    expect(pluginHooksFile.safeParse({ PreToolUse: [] }).success).toBe(false);
  });
});
