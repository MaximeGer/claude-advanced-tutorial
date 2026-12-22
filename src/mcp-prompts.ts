import type { McpPrompt } from "./schemas/mcp.js";

/**
 * Nom de serveur tel qu'il apparaît dans `/mcp__<serveur>__<prompt>` : tout caractère hors `A-Z a-z 0-9 _ -` devient `_`
 * (règle citée par la doc Claude Code). Le nom du prompt, lui, est conservé tel que le serveur le déclare.
 */
export const normalizeServerName = (server: string) => server.replace(/[^A-Za-z0-9_-]/g, "_");

/** Forme tapée, qui exécute le prompt : `/mcp__serveur__prompt`. */
export const promptCommandName = (server: string, prompt: string) => `/mcp__${normalizeServerName(server)}__${prompt}`;

/** Forme affichée dans le menu `/` d'après la doc : `/serveur:prompt (MCP)`. La règle de normalisation de cette forme n'est pas documentée. */
export const promptMenuLabel = (server: string, prompt: string) => `/${server}:${prompt} (MCP)`;

/** Les serveurs nommés ainsi n'exposent pas leurs prompts (nom réservé aux skills synchronisés depuis claude.ai). */
export const RESERVED_SERVER_NAMES = ["anthropic-skills"] as const;
export const exposesPrompts = (server: string) => !(RESERVED_SERVER_NAMES as readonly string[]).includes(server);

export interface ParsedPromptArgs {
  args: Record<string, string>;
  missing: string[];
  extra: string[];
}

/**
 * Associe les mots saisis après la commande aux paramètres déclarés par le prompt, dans l'ordre.
 * La doc dit « space-separated » et « parsed based on the prompt's defined parameters » ; l'association par POSITION
 * est une déduction de ses exemples (`/mcp__jira__create_issue login-bug high`). Les guillemets ne sont pas gérés ici.
 */
export function parsePromptArgs(prompt: McpPrompt, input: string): ParsedPromptArgs {
  const declared = prompt.arguments ?? [];
  const words = input.trim().split(/\s+/).filter(Boolean);
  const args: Record<string, string> = {};
  declared.forEach((a, i) => {
    if (words[i] !== undefined) args[a.name] = words[i]!;
  });
  return {
    args,
    missing: declared.filter((a) => a.required && args[a.name] === undefined).map((a) => a.name),
    extra: words.slice(declared.length),
  };
}

/** Une ligne d'aide : `/mcp__s__p <city> [state]` (obligatoires entre <>, facultatifs entre []). */
export function promptUsage(server: string, prompt: McpPrompt): string {
  const parts = (prompt.arguments ?? []).map((a) => (a.required ? `<${a.name}>` : `[${a.name}]`));
  return [promptCommandName(server, prompt.name), ...parts].join(" ");
}
