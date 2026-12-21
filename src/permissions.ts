export type Decision = "deny" | "ask" | "allow" | "default";
export interface Rules { allow?: string[]; ask?: string[]; deny?: string[] }

function parseRule(rule: string): { tool: string; pattern?: string } {
  const m = /^([^(]+)(?:\((.*)\))?$/.exec(rule);
  return { tool: m?.[1] ?? rule, pattern: m?.[2] };
}

function globToRegExp(glob: string): RegExp {
  const esc = glob.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${esc}$`);
}

/** `Bash(npm run:*)` = préfixe `npm run` ; sinon `*` est un joker. */
function matches(rule: string, tool: string, arg?: string): boolean {
  const r = parseRule(rule);
  if (r.tool !== tool) return false;
  if (r.pattern === undefined) return true; // règle sans motif : tout l'outil
  if (arg === undefined) return false;
  if (r.pattern.endsWith(":*")) {
    const prefix = r.pattern.slice(0, -2);
    return arg === prefix || arg.startsWith(prefix + " ");
  }
  return globToRegExp(r.pattern).test(arg);
}

/**
 * Évaluation simplifiée : deny > ask > allow > mode par défaut.
 * Un `deny` gagne donc toujours, quelle que soit la couche qui l'a déclaré (les listes se cumulent).
 */
export function evaluate(rules: Rules, tool: string, arg?: string): Decision {
  if (rules.deny?.some((r) => matches(r, tool, arg))) return "deny";
  if (rules.ask?.some((r) => matches(r, tool, arg))) return "ask";
  if (rules.allow?.some((r) => matches(r, tool, arg))) return "allow";
  return "default";
}
