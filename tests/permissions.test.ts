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
