import { describe, expect, it } from "vitest";
import { evaluate } from "../src/index.js";

describe("règles de permissions (modèle simplifié)", () => {
  const rules = {
    allow: ["Bash(npm run test:*)", "Read(./src/**)", "Edit"],
    ask: ["Bash(git push:*)"],
    deny: ["Read(./.env)", "Bash(rm -rf:*)"],
  };
  it.each([
    ["Bash", "npm run test --watch", "allow"], // `:*` = préfixe de commande + arguments
    ["Bash", "npm run test", "allow"],
    ["Bash", "npm run testing", "default"], // le préfixe s'arrête à une limite de mot
    ["Bash", "npm run build", "default"],
    ["Bash", "git push origin main", "ask"],
    ["Bash", "rm -rf /", "deny"],
    ["Read", "./.env", "deny"],
    ["Read", "./src/a/b.ts", "allow"],
    ["Read", "./other.ts", "default"],
    ["Edit", "anything", "allow"], // règle sans motif = tout l'outil
    ["Write", "x", "default"],
  ])("%s(%s) → %s", (tool, arg, expected) => expect(evaluate(rules, tool, arg)).toBe(expected));

  it("deny gagne sur allow", () => {
    expect(evaluate({ allow: ["Read"], deny: ["Read(./.env)"] }, "Read", "./.env")).toBe("deny");
  });
  it("ask gagne sur allow", () => {
    expect(evaluate({ allow: ["Bash"], ask: ["Bash(git push:*)"] }, "Bash", "git push")).toBe("ask");
  });
});

import { evaluateWithSkill, splitCompound, stripWrappers } from "../src/index.js";

describe("motifs Bash : `*`, `:*` et commande nue", () => {
  const allow = (rule: string, cmd: string) => evaluate({ allow: [rule] }, "Bash", cmd) === "allow";
  it("`Bash(ls *)` : ls seul et ls avec arguments, pas lsof", () => {
    expect(allow("Bash(ls *)", "ls")).toBe(true);
    expect(allow("Bash(ls *)", "ls -la")).toBe(true);
    expect(allow("Bash(ls *)", "lsof")).toBe(false);
  });
  it("`Bash(ls*)` sans espace : matche aussi lsof", () => expect(allow("Bash(ls*)", "lsof")).toBe(true));
  it("`Bash(ls:*)` équivaut à `Bash(ls *)`", () => {
    for (const c of ["ls", "ls -la", "lsof"]) expect(allow("Bash(ls:*)", c)).toBe(allow("Bash(ls *)", c));
  });
  it("sans joker : correspondance exacte", () => {
    expect(allow("Bash(npm run build)", "npm run build")).toBe(true);
    expect(allow("Bash(npm run build)", "npm run build --prod")).toBe(false);
  });
  it("`Bash(git log *)` n'autorise pas les autres sous-commandes git", () => {
    expect(allow("Bash(git log *)", "git log --oneline")).toBe(true);
    expect(allow("Bash(git log *)", "git push")).toBe(false);
  });
  it("`Bash(* --help *)` ne matche pas la commande nue `npm --help`", () => {
    expect(allow("Bash(* --help *)", "npm --help x")).toBe(true);
    expect(allow("Bash(* --help *)", "npm --help")).toBe(false);
  });
  it("`Bash(*)` équivaut à `Bash`", () => expect(allow("Bash(*)", "n'importe quoi")).toBe(true));
});

describe("commandes composées", () => {
  it.each([
    ["a && b", ["a", "b"]], ["a || b", ["a", "b"]], ["a; b", ["a", "b"]], ["a | b", ["a", "b"]],
    ["a |& b", ["a", "b"]], ["a & b", ["a", "b"]], ["a\nb", ["a", "b"]], ["seul", ["seul"]],
  ])("splitCompound(%j)", (cmd, expected) => expect(splitCompound(cmd)).toEqual(expected));

  it("un allow doit couvrir TOUS les sous-ordres", () => {
    const rules = { allow: ["Bash(git status *)"] };
    expect(evaluate(rules, "Bash", "git status")).toBe("allow");
    expect(evaluate(rules, "Bash", "git status && rm -rf /")).toBe("default");
  });
  it("un deny sur UN sous-ordre suffit", () => {
    expect(evaluate({ allow: ["Bash(git *)"], deny: ["Bash(git push *)"] }, "Bash", "git status && git push origin main")).toBe("deny");
  });
  it.each([["time ls", "ls"], ["nohup ls", "ls"], ["timeout 5 ls", "ls"], ["nice -n 10 ls", "ls"], ["time nohup ls", "ls"]])(
    "stripWrappers(%j)", (c, e) => expect(stripWrappers(c)).toBe(e));
  it("une enveloppe ne contourne pas un deny", () => {
    expect(evaluate({ deny: ["Bash(rm *)"] }, "Bash", "timeout 5 rm -rf x")).toBe("deny");
  });
  it("PAS une frontière de sécurité : un chemin absolu contourne le deny (limite connue)", () => {
    expect(evaluate({ deny: ["Bash(curl *)"] }, "Bash", "/usr/bin/curl http://x")).toBe("default");
    expect(evaluate({ deny: ["Bash(curl *)"] }, "Bash", "sh -c 'curl http://x'")).toBe("default");
  });
  it("un deny sur l'outil nu bloque toute commande", () => expect(evaluate({ deny: ["Bash"] }, "Bash", "ls")).toBe("deny"));
});

describe("pendant un skill : allowed-tools accorde, disallowed-tools refuse", () => {
  const settings = { deny: ["Read(./.env)"] };
  const commit = { allowed: ["Bash(git add *)", "Bash(git commit *)"] };
  it("allowed-tools accorde sans demander", () => {
    expect(evaluateWithSkill({}, commit, "Bash", "git add .")).toBe("allow");
    expect(evaluate({}, "Bash", "git add .")).toBe("default"); // sans le skill : on demanderait
  });
  it("allowed-tools NE RESTREINT PAS : un outil non listé reste soumis aux réglages", () => {
    expect(evaluateWithSkill({}, commit, "Bash", "npm test")).toBe("default"); // pas interdit, juste pas pré-approuvé
    expect(evaluateWithSkill({ allow: ["Bash(npm test)"] }, commit, "Bash", "npm test")).toBe("allow");
  });
  it("disallowed-tools refuse tant que le skill est actif", () => {
    const audit = { disallowed: ["Edit", "Bash(git push *)"] };
    expect(evaluateWithSkill({ allow: ["Edit"] }, audit, "Edit", "a.ts")).toBe("deny");
    expect(evaluateWithSkill({ allow: ["Bash"] }, audit, "Bash", "git push origin main")).toBe("deny");
    expect(evaluateWithSkill({ allow: ["Bash"] }, audit, "Bash", "git status")).toBe("allow");
  });
  it("un deny des réglages l'emporte sur le grant du skill (hypothèse)", () => {
    expect(evaluateWithSkill(settings, { allowed: ["Read"] }, "Read", "./.env")).toBe("deny");
  });
  it("un ask des réglages reste un ask (hypothèse)", () => {
    expect(evaluateWithSkill({ ask: ["Bash(git commit *)"] }, commit, "Bash", "git commit -m x")).toBe("ask");
  });
});
