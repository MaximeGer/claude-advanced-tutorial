import { describe, expect, it } from "vitest";
import {
  AGENT_EFFORT_LEVELS, AGENT_PERMISSION_MODES, agentFrontmatter, commandFrontmatter, commandNameFromFile,
  outputStyleFrontmatter, parseToolList, renderSkillArguments, skillFrontmatter,
} from "../src/index.js";
import { readMd } from "./helpers.js";

const okAgent = { name: "a", description: "d" };

describe("sous-agents", () => {
  it("l'exemple est valide", () => expect(agentFrontmatter.safeParse(readMd("project/.claude/agents/reviewer.md").data).success).toBe(true));
  it("name et description sont requis", () => {
    expect(agentFrontmatter.safeParse({ description: "d" }).success).toBe(false);
    expect(agentFrontmatter.safeParse({ name: "a" }).success).toBe(false);
  });
  it("name sans « : »", () => expect(agentFrontmatter.safeParse({ ...okAgent, name: "a:b" }).success).toBe(false));
  it.each(AGENT_PERMISSION_MODES)("permissionMode %s", (m) => expect(agentFrontmatter.safeParse({ ...okAgent, permissionMode: m }).success).toBe(true));
  it.each(AGENT_EFFORT_LEVELS)("effort %s", (e) => expect(agentFrontmatter.safeParse({ ...okAgent, effort: e }).success).toBe(true));
  it.each(["user", "project", "local"])("memory %s", (m) => expect(agentFrontmatter.safeParse({ ...okAgent, memory: m }).success).toBe(true));
  it("memory inconnue refusée", () => expect(agentFrontmatter.safeParse({ ...okAgent, memory: "team" }).success).toBe(false));
  it("isolation: worktree seulement", () => {
    expect(agentFrontmatter.safeParse({ ...okAgent, isolation: "worktree" }).success).toBe(true);
    expect(agentFrontmatter.safeParse({ ...okAgent, isolation: "docker" }).success).toBe(false);
  });
  it.each(["sonnet", "opus", "haiku", "fable", "inherit", "claude-sonnet-5-5"])("model %s", (m) =>
    expect(agentFrontmatter.safeParse({ ...okAgent, model: m }).success).toBe(true));
  it("tools en liste ou chaîne", () => {
    expect(agentFrontmatter.safeParse({ ...okAgent, tools: "Read, Grep" }).success).toBe(true);
    expect(agentFrontmatter.safeParse({ ...okAgent, tools: ["Read"] }).success).toBe(true);
  });
  it("tous les champs divers ensemble", () => {
    expect(agentFrontmatter.safeParse({
      ...okAgent, maxTurns: 5, autoCompactWindow: 1000, skills: ["s"], mcpServers: ["m"], hooks: {},
      background: true, omitClaudeMd: true, initialPrompt: "go", color: "red", experimental: true,
    }).success).toBe(true);
  });
  it("champ inconnu refusé (faute de frappe)", () => expect(agentFrontmatter.safeParse({ ...okAgent, tool: "Read" }).success).toBe(false));
  it("maxTurns doit être un entier positif", () => expect(agentFrontmatter.safeParse({ ...okAgent, maxTurns: 0 }).success).toBe(false));
});

describe("skills", () => {
  it("l'exemple est valide", () => expect(skillFrontmatter.safeParse(readMd("project/.claude/skills/deploy/SKILL.md").data).success).toBe(true));
  it("tous les champs sont facultatifs", () => expect(skillFrontmatter.safeParse({}).success).toBe(true));
  it("disable-model-invocation et user-invocable sont booléens", () => {
    expect(skillFrontmatter.safeParse({ "disable-model-invocation": true, "user-invocable": false }).success).toBe(true);
    expect(skillFrontmatter.safeParse({ "disable-model-invocation": "oui" }).success).toBe(false);
  });
  it("context: fork + agent + background", () => {
    expect(skillFrontmatter.safeParse({ context: "fork", agent: "reviewer", background: true }).success).toBe(true);
    expect(skillFrontmatter.safeParse({ context: "inline" }).success).toBe(false);
  });
  it("allowed-tools / disallowed-tools", () => {
    expect(skillFrontmatter.safeParse({ "allowed-tools": "Read, Grep", "disallowed-tools": ["Write"] }).success).toBe(true);
  });
  it("informatif : metadata, license, compatibility", () => {
    expect(skillFrontmatter.safeParse({ metadata: { a: 1 }, license: "MIT", compatibility: "claude-code" }).success).toBe(true);
  });
  it("champ inconnu refusé", () => expect(skillFrontmatter.safeParse({ nom: "x" }).success).toBe(false));
});

describe("skills : restreindre les commandes (allowed-tools / disallowed-tools)", () => {
  it("exemples commit et audit valides", () => {
    for (const f of ["commit", "audit"]) expect(skillFrontmatter.safeParse(readMd(`project/.claude/skills/${f}/SKILL.md`).data).success).toBe(true);
  });
  it("commit : 4 règles git, YAML en chaîne séparée par des espaces", () => {
    const fm = skillFrontmatter.parse(readMd("project/.claude/skills/commit/SKILL.md").data);
    expect(parseToolList(fm["allowed-tools"]!)).toEqual(["Bash(git add *)", "Bash(git commit *)", "Bash(git status *)", "Bash(git diff *)"]);
  });
  it("audit : listes YAML, lecture seule", () => {
    const fm = skillFrontmatter.parse(readMd("project/.claude/skills/audit/SKILL.md").data);
    expect(parseToolList(fm["allowed-tools"]!)).toContain("Read");
    expect(parseToolList(fm["disallowed-tools"]!)).toEqual(["Edit", "Write", "Bash(git push *)", "Bash(rm *)"]);
  });
  it.each([
    ["espaces", "Read Grep Bash(git log *)", ["Read", "Grep", "Bash(git log *)"]],
    ["virgules", "Read, Grep, Bash(git log *)", ["Read", "Grep", "Bash(git log *)"]],
    ["liste YAML", ["Read", "Grep"], ["Read", "Grep"]],
    ["espaces dans les parenthèses", "Bash(git add *) Bash(git commit *)", ["Bash(git add *)", "Bash(git commit *)"]],
    ["virgule dans les parenthèses", "Agent(worker, researcher), Read", ["Agent(worker, researcher)", "Read"]],
    ["script du skill", 'Bash("${CLAUDE_SKILL_DIR}/scripts/render.sh" *)', ['Bash("${CLAUDE_SKILL_DIR}/scripts/render.sh" *)']],
    ["MCP et Skill", "mcp__srv__outil Skill(commit)", ["mcp__srv__outil", "Skill(commit)"]],
  ])("parseToolList accepte : %s", (_n, input, expected) => expect(parseToolList(input as string | string[])).toEqual(expected));

  it.each(["Read", "Read, Grep", ["Edit"], "WebFetch(domain:example.com)", "mcp__srv__*"])("règle valide : %j", (v) =>
    expect(skillFrontmatter.safeParse({ "allowed-tools": v }).success).toBe(true));
  it.each(["(oops)", "Bash()", "1Bash", ["Read", "(x)"]])("règle invalide refusée : %j", (v) => {
    expect(skillFrontmatter.safeParse({ "allowed-tools": v }).success).toBe(false);
    expect(skillFrontmatter.safeParse({ "disallowed-tools": v }).success).toBe(false);
  });
  it("les commandes (ancien format) valident aussi leurs règles", () => {
    expect(commandFrontmatter.safeParse({ "allowed-tools": "Bash(git status *)" }).success).toBe(true);
    expect(commandFrontmatter.safeParse({ "allowed-tools": "(x)" }).success).toBe(false);
  });
});

describe("commandes (ancien format)", () => {
  it("l'exemple est valide", () => expect(commandFrontmatter.safeParse(readMd("project/.claude/commands/hello.md").data).success).toBe(true));
  it("mêmes champs que les skills, sauf name et paths", () => {
    expect(commandFrontmatter.safeParse({ name: "x" }).success).toBe(false);
    expect(commandFrontmatter.safeParse({ paths: "src/**" }).success).toBe(false);
    expect(commandFrontmatter.safeParse({ description: "d", model: "opus" }).success).toBe(true);
  });
  it.each([["deploy.md", "/deploy"], [".claude/commands/hello.md", "/hello"]])("%s → %s", (f, n) => expect(commandNameFromFile(f)).toBe(n));
});

describe("variables de skill", () => {
  it("$ARGUMENTS, $ARGUMENTS[N], $N", () => {
    expect(renderSkillArguments("$ARGUMENTS|$ARGUMENTS[1]|$0", ["a", "b"])).toBe("a b|b|a");
  });
  it("$nom via `arguments`", () => expect(renderSkillArguments("$env/$version", ["prod", "1.2"], ["env", "version"])).toBe("prod/1.2"));
  it("argument manquant → vide", () => expect(renderSkillArguments("[$ARGUMENTS[3]]", ["a"])).toBe("[]"));
  it("le corps de l'exemple se rend", () => {
    const out = renderSkillArguments(readMd("project/.claude/skills/deploy/SKILL.md").body, ["staging", "2.0"], ["env", "version"]);
    expect(out).toContain("Déploie sur staging (version 2.0)");
    expect(out).toContain("$ARGUMENTS[0]".replace("$ARGUMENTS[0]", "staging"));
  });
});

describe("output styles", () => {
  it("l'exemple est valide", () => expect(outputStyleFrontmatter.safeParse(readMd("plugin/output-styles/terse.md").data).success).toBe(true));
  it("champ inconnu refusé", () => expect(outputStyleFrontmatter.safeParse({ nom: "x" }).success).toBe(false));
});
