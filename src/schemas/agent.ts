import { z } from "zod";
import { AGENT_EFFORT_LEVELS, AGENT_PERMISSION_MODES } from "../reference/settings-files.js";
import { hooksSchema } from "./hooks.js";

const toolList = z.union([z.string(), z.array(z.string())]);

/** `.claude/agents/*.md` ou `~/.claude/agents/*.md` : en-tête YAML. `name` et `description` requis. */
export const agentFrontmatter = z.object({
  name: z.string().min(1).refine((n) => !n.includes(":"), "name ne doit pas contenir « : »"),
  description: z.string().min(1),
  tools: toolList.optional(),
  disallowedTools: toolList.optional(),
  model: z.string().optional(), // sonnet | opus | haiku | fable | ID complet | inherit
  effort: z.enum(AGENT_EFFORT_LEVELS).optional(),
  permissionMode: z.enum(AGENT_PERMISSION_MODES).optional(),
  maxTurns: z.number().int().positive().optional(),
  autoCompactWindow: z.number().int().positive().optional(),
  skills: z.array(z.string()).optional(),
  mcpServers: z.union([z.array(z.union([z.string(), z.record(z.unknown())])), z.record(z.unknown())]).optional(),
  hooks: hooksSchema.optional(),
  memory: z.enum(["user", "project", "local"]).optional(),
  background: z.boolean().optional(),
  isolation: z.literal("worktree").optional(),
  omitClaudeMd: z.boolean().optional(),
  initialPrompt: z.string().optional(),
  color: z.string().optional(),
  experimental: z.boolean().optional(),
}).strict();
export type AgentFrontmatter = z.infer<typeof agentFrontmatter>;

export const AGENT_MODEL_ALIASES = ["sonnet", "opus", "haiku", "fable", "inherit"] as const;
