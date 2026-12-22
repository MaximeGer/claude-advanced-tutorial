import { z } from "zod";

export const MCP_TRANSPORTS = ["stdio", "http", "sse", "ws"] as const;
export const MCP_SCOPES = ["local", "project", "user"] as const;

const shared = {
  timeout: z.number().int().positive().optional(), // ms, par serveur
  alwaysLoad: z.boolean().optional(),
  discoveryCache: z.boolean().optional(),
};

const stdio = z.object({
  type: z.literal("stdio").optional(), // stdio est implicite avec `command`
  command: z.string().min(1),
  args: z.array(z.string()).optional(),
  env: z.record(z.string()).optional(),
  ...shared,
}).strict();

/** `type` est OBLIGATOIRE dès qu'il y a une `url`. */
const remote = z.object({
  type: z.enum(["http", "sse", "ws"]),
  url: z.string().min(1),
  headers: z.record(z.string()).optional(),
  headersHelper: z.string().optional(),
  ...shared,
}).strict();

export const mcpServerSchema = z.union([stdio, remote]);
export const mcpJsonSchema = z.object({ mcpServers: z.record(mcpServerSchema) }).strict();
export type McpJson = z.infer<typeof mcpJsonSchema>;

/** Où `claude mcp add --scope X` écrit. */
export const MCP_SCOPE_STORAGE: Record<(typeof MCP_SCOPES)[number], string> = {
  local: "~/.claude.json, sous le chemin du projet (défaut)",
  project: ".mcp.json",
  user: "~/.claude.json, tous les projets",
};

/** `${VAR}` et `${VAR:-défaut}`. Variable absente sans défaut → erreur. */
export function expandEnv(input: string, env: Record<string, string | undefined>): string {
  return input.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g, (_m, name: string, dflt?: string) => {
    const v = env[name];
    if (v !== undefined && v !== "") return v;
    if (dflt !== undefined) return dflt;
    throw new Error(`Variable d'environnement manquante : ${name}`);
  });
}

/** Développe uniquement les champs concernés : command, args, env, url, headers. */
export function expandServer(server: z.infer<typeof mcpServerSchema>, env: Record<string, string | undefined>) {
  const ex = (s: string) => expandEnv(s, env);
  const exRec = (r?: Record<string, string>) => r && Object.fromEntries(Object.entries(r).map(([k, v]) => [k, ex(v)]));
  const out: Record<string, unknown> = { ...server };
  if ("command" in server) {
    out.command = ex(server.command);
    if (server.args) out.args = server.args.map(ex);
    if (server.env) out.env = exRec(server.env);
  } else {
    out.url = ex(server.url);
    if (server.headers) out.headers = exRec(server.headers);
  }
  return out;
}

/** Réponse du serveur à `prompts/list` : nom, titre et description facultatifs, arguments déclarés (observé sur un vrai serveur). */
export const mcpPromptSchema = z.object({
  name: z.string().min(1),
  title: z.string().optional(),
  description: z.string().optional(),
  arguments: z.array(z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    required: z.boolean().optional(),
  })).optional(),
});
export const mcpPromptsListResult = z.object({ prompts: z.array(mcpPromptSchema) });

/** Réponse à `prompts/get` : les messages injectés dans la conversation. */
export const mcpPromptsGetResult = z.object({
  description: z.string().optional(),
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.object({ type: z.string() }).passthrough(),
  })).min(1),
});
export type McpPrompt = z.infer<typeof mcpPromptSchema>;
