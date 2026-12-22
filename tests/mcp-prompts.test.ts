import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MCP_PRIMITIVES, exposesPrompts, mcpPromptsGetResult, mcpPromptsListResult, normalizeServerName, parsePromptArgs,
  promptCommandName, promptMenuLabel, promptUsage,
} from "../src/index.js";
import { ROOT } from "./helpers.js";

// Réponses réelles capturées sur @modelcontextprotocol/server-everything (voir tests/fixtures).
const fixture = JSON.parse(readFileSync(join(ROOT, "tests/fixtures/everything-prompts.json"), "utf8"));
const list = mcpPromptsListResult.parse(fixture.promptsList);
const prompt = (name: string) => list.prompts.find((p) => p.name === name)!;

describe("MCP prompts : protocole (réponses réelles capturées)", () => {
  it("le serveur annonce la capacité `prompts` avec listChanged", () => {
    expect(fixture.capabilities).toEqual({ prompts: { listChanged: true } });
  });
  it("prompts/list : nom, titre, description, arguments", () => {
    expect(list.prompts.map((p) => p.name)).toEqual(["simple-prompt", "args-prompt", "completable-prompt", "resource-prompt"]);
    expect(prompt("simple-prompt").arguments).toBeUndefined(); // aucun argument
    expect(prompt("args-prompt").arguments).toEqual([
      { name: "city", description: "Name of the city", required: true },
      { name: "state", required: false },
    ]);
  });
  it("prompts/get renvoie des messages à injecter dans la conversation", () => {
    const got = mcpPromptsGetResult.parse(fixture.promptsGetArgsPrompt);
    expect(got.messages[0]).toMatchObject({ role: "user", content: { type: "text", text: "What's weather in Paris, IDF?" } });
  });
  it("un prompt sans nom est refusé par le schéma", () => {
    expect(mcpPromptsListResult.safeParse({ prompts: [{ description: "x" }] }).success).toBe(false);
  });
});

describe("MCP prompts : noms des commandes", () => {
  it("forme tapée : /mcp__serveur__prompt (le nom du prompt est conservé, tirets compris)", () => {
    expect(promptCommandName("everything", "simple-prompt")).toBe("/mcp__everything__simple-prompt");
    expect(promptCommandName("github", "pr_review")).toBe("/mcp__github__pr_review");
  });
  it("forme du menu : /serveur:prompt (MCP)", () => {
    expect(promptMenuLabel("everything", "simple-prompt")).toBe("/everything:simple-prompt (MCP)");
  });
  it.each([
    ["my server", "my_server"], ["a.b", "a_b"], ["deploy-tools", "deploy-tools"], ["un_nom", "un_nom"], ["café", "caf_"], ["x/y:z", "x_y_z"],
  ])("normalisation du serveur %j → %j", (input, expected) => expect(normalizeServerName(input)).toBe(expected));
  it("la normalisation touche le serveur, jamais le prompt", () => {
    expect(promptCommandName("my.server", "Pre Deploy")).toBe("/mcp__my_server__Pre Deploy");
  });
  it("`anthropic-skills` est réservé : ses prompts n'apparaissent pas", () => {
    expect(exposesPrompts("anthropic-skills")).toBe(false);
    expect(exposesPrompts("everything")).toBe(true);
  });
});

describe("MCP prompts : arguments positionnels", () => {
  it("sans argument déclaré", () => {
    expect(parsePromptArgs(prompt("simple-prompt"), "")).toEqual({ args: {}, missing: [], extra: [] });
  });
  it("associe les mots aux paramètres dans l'ordre", () => {
    expect(parsePromptArgs(prompt("args-prompt"), "Paris IDF")).toEqual({ args: { city: "Paris", state: "IDF" }, missing: [], extra: [] });
  });
  it("un argument facultatif peut manquer", () => {
    expect(parsePromptArgs(prompt("args-prompt"), "Paris")).toEqual({ args: { city: "Paris" }, missing: [], extra: [] });
  });
  it("un argument obligatoire manquant est signalé", () => {
    expect(parsePromptArgs(prompt("args-prompt"), "")).toMatchObject({ missing: ["city"] });
    expect(parsePromptArgs(prompt("completable-prompt"), "Engineering")).toMatchObject({ missing: ["name"] });
  });
  it("les mots en trop sont signalés", () => {
    expect(parsePromptArgs(prompt("args-prompt"), "Paris IDF France")).toMatchObject({ extra: ["France"] });
  });
  it("exemple de la doc : /mcp__jira__create_issue login-bug high", () => {
    const jira = { name: "create_issue", arguments: [{ name: "title", required: true }, { name: "priority", required: true }] };
    expect(parsePromptArgs(jira, "login-bug high").args).toEqual({ title: "login-bug", priority: "high" });
  });
  it("aide : obligatoires entre <>, facultatifs entre []", () => {
    expect(promptUsage("everything", prompt("args-prompt"))).toBe("/mcp__everything__args-prompt <city> [state]");
    expect(promptUsage("everything", prompt("simple-prompt"))).toBe("/mcp__everything__simple-prompt");
  });
});

describe("les trois primitives MCP", () => {
  it("tools : modèle ; prompts : utilisateur", () => {
    expect(MCP_PRIMITIVES.tools.drivenBy).toBe("le modèle");
    expect(MCP_PRIMITIVES.prompts.drivenBy).toBe("l'utilisateur");
  });
  it.each(Object.entries(MCP_PRIMITIVES))("%s : méthodes du protocole", (name, p) => {
    expect(p.list).toBe(`${name}/list`);
    expect(p.use).toMatch(new RegExp(`^${name}/`));
  });
});
