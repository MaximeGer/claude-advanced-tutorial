import { z } from "zod";
import { HOOK_EVENTS } from "../reference/hook-events.js";

const common = {
  if: z.string().optional(),
  timeout: z.number().positive().optional(),
  statusMessage: z.string().optional(),
  /** Skills seulement. */
  once: z.boolean().optional(),
};
const onFailure = z.string().optional();

export const commandHook = z.object({
  type: z.literal("command"),
  command: z.string().min(1),
  args: z.array(z.string()).optional(),
  async: z.boolean().optional(),
  asyncRewake: z.boolean().optional(),
  shell: z.string().optional(),
  onFailure,
  ...common,
}).strict();

export const httpHook = z.object({
  type: z.literal("http"),
  url: z.string().url(),
  headers: z.record(z.string()).optional(),
  allowedEnvVars: z.array(z.string()).optional(),
  onFailure,
  ...common,
}).strict();

export const mcpToolHook = z.object({
  type: z.literal("mcp_tool"),
  server: z.string().min(1),
  tool: z.string().min(1),
  input: z.record(z.unknown()).optional(),
  onFailure,
  ...common,
}).strict();

export const promptHook = z.object({
  type: z.literal("prompt"),
  prompt: z.string().min(1),
  model: z.string().optional(),
  ...common,
}).strict();

/** Expérimental d'après le doc. */
export const agentHook = z.object({
  type: z.literal("agent"),
  prompt: z.string().min(1),
  model: z.string().optional(),
  ...common,
}).strict();

export const hookSchema = z.discriminatedUnion("type", [commandHook, httpHook, mcpToolHook, promptHook, agentHook]);

export const hookMatcherGroup = z.object({
  matcher: z.string().optional(),
  hooks: z.array(hookSchema).min(1),
}).strict();

/** Clé `hooks` des settings, de `hooks/hooks.json` ou de l'en-tête d'un skill/agent. */
export const hooksSchema = z.record(z.enum(HOOK_EVENTS), z.array(hookMatcherGroup));
export type Hooks = z.infer<typeof hooksSchema>;

/** Fichier `hooks/hooks.json` d'un plugin. */
export const pluginHooksFile = z.object({ hooks: hooksSchema }).strict();
