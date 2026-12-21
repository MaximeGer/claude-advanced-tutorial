export type Decision = "deny" | "ask" | "allow" | "default";
export interface Rules { allow?: string[]; ask?: string[]; deny?: string[] }

function parseRule(rule: string): { tool: string; pattern?: string } {
  const m = /^([^(]+)(?:\((.*)\))?$/.exec(rule);
  return { tool: m?.[1] ?? rule, pattern: m?.[2] };
}

const esc = (glob: string) => glob.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");

/**
 * Motif d'une règle contre un argument (commande Bash, chemin, domaine…).
 * - `Bash(ls *)` et `Bash(ls:*)` : `ls` seul OU `ls` suivi d'espace + arguments ; pas `lsof`.
 * - `Bash(ls*)` : tout ce qui commence par `ls`, donc `lsof` aussi.
 * - Le cas « commande nue » ne vaut que si le `*` final est le SEUL joker (`Bash(* --help *)` ne matche pas `npm --help`).
 * - Sans `*` : correspondance exacte.
 */
function patternMatches(pattern: string, arg: string): boolean {
  if (pattern === "*") return true;
  const prefixForm = pattern.endsWith(":*") ? pattern.slice(0, -2) : pattern.endsWith(" *") ? pattern.slice(0, -2) : null;
  if (prefixForm !== null) {
    const bareAllowed = !prefixForm.includes("*");
    return new RegExp(`^${esc(prefixForm)}${bareAllowed ? "(?: .*)?" : " .*"}$`, "s").test(arg);
  }
  return new RegExp(`^${esc(pattern)}$`, "s").test(arg);
}

function matches(rule: string, tool: string, arg?: string): boolean {
  const r = parseRule(rule);
  if (r.tool !== tool) return false;
  if (r.pattern === undefined || r.pattern === "*") return true; // `Bash(*)` ≡ `Bash`
  return arg !== undefined && patternMatches(r.pattern, arg);
}

/** Séparateurs reconnus : && || ; | |& & et retours à la ligne. */
export function splitCompound(command: string): string[] {
  return command.split(/\s*(?:&&|\|\||\|&|[;|&\n])\s*/).map((s) => s.trim()).filter(Boolean);
}

/** Enveloppes retirées avant comparaison (sous-ensemble : time, nohup, command, builtin, timeout N, nice). */
export function stripWrappers(cmd: string): string {
  let prev: string;
  do {
    prev = cmd;
    cmd = cmd.replace(/^(?:time|nohup|command|builtin)\s+/, "").replace(/^timeout\s+\S+\s+/, "").replace(/^nice(?:\s+-n\s+\d+)?\s+/, "");
  } while (cmd !== prev);
  return cmd;
}

/**
 * Évaluation simplifiée : deny > ask > allow > mode par défaut.
 * Pour Bash, la commande est découpée : un `deny`/`ask` qui touche UN sous-ordre suffit,
 * mais un `allow` doit couvrir TOUS les sous-ordres (`git status && rm -rf /` n'est pas autorisé par `Bash(git status)`).
 * Ce n'est PAS une frontière de sécurité : `/usr/bin/curl` ou `sh -c 'curl …'` échappent à `Bash(curl *)`.
 */
export function evaluate(rules: Rules, tool: string, arg?: string): Decision {
  if (tool === "Bash" && arg !== undefined) {
    const subs = splitCompound(arg).map(stripWrappers);
    if (subs.some((s) => rules.deny?.some((r) => matches(r, tool, s)))) return "deny";
    if (subs.some((s) => rules.ask?.some((r) => matches(r, tool, s)))) return "ask";
    if (subs.length > 0 && subs.every((s) => rules.allow?.some((r) => matches(r, tool, s)))) return "allow";
    return "default";
  }
  if (rules.deny?.some((r) => matches(r, tool, arg))) return "deny";
  if (rules.ask?.some((r) => matches(r, tool, arg))) return "ask";
  if (rules.allow?.some((r) => matches(r, tool, arg))) return "allow";
  return "default";
}

export interface SkillTools { allowed?: string[]; disallowed?: string[] }

/**
 * Pendant qu'un skill est actif : `allowed-tools` AJOUTE des autorisations (il ne restreint rien),
 * `disallowed-tools` AJOUTE des interdictions. Les réglages (settings) continuent de s'appliquer.
 * Hypothèse (non documentée en toutes lettres) : un deny ou ask des réglages l'emporte sur le grant du skill.
 */
export function evaluateWithSkill(rules: Rules, skill: SkillTools, tool: string, arg?: string): Decision {
  return evaluate(
    {
      allow: [...(rules.allow ?? []), ...(skill.allowed ?? [])],
      ask: rules.ask,
      deny: [...(rules.deny ?? []), ...(skill.disallowed ?? [])],
    },
    tool,
    arg,
  );
}
