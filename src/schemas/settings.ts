import { z } from "zod";
import { TOP_LEVEL_SETTINGS_KEYS } from "../reference/settings-keys.js";
import { EFFORT_LEVELS, PERMISSION_MODES } from "../reference/settings-files.js";
import { hooksSchema } from "./hooks.js";

/** `Outil` ou `Outil(motif)`, ex. `Bash(npm run test:*)`, `Read(./.env)`, `mcp__srv__outil`. */
export const permissionRule = z.string().regex(/^[A-Za-z_][\w.*-]*(\(.+\))?$/, "Format attendu : Outil ou Outil(motif)");

export const permissionsSchema = z.object({
  allow: z.array(permissionRule).optional(),
  ask: z.array(permissionRule).optional(),
  deny: z.array(permissionRule).optional(),
  defaultMode: z.enum(PERMISSION_MODES).optional(),
  additionalDirectories: z.array(z.string()).optional(),
}).passthrough();

/**
 * Schéma des clés les plus utiles, typées. Les autres clés de l'index officiel passent (`passthrough`) ;
 * `findUnknownSettingsKeys` détecte celles qui n'existent nulle part (fautes de frappe).
 */
export const settingsSchema = z.object({
  $schema: z.string().optional(),
  model: z.string().optional(),
  fallbackModel: z.union([z.string(), z.array(z.string())]).optional(),
  availableModels: z.array(z.string()).optional(),
  effortLevel: z.enum(EFFORT_LEVELS).optional(),
  alwaysThinkingEnabled: z.boolean().optional(),
  language: z.string().optional(),
  outputStyle: z.string().optional(),
  permissions: permissionsSchema.optional(),
  env: z.record(z.string()).optional(),
  hooks: hooksSchema.optional(),
  disableAllHooks: z.boolean().optional(),
  enableAllProjectMcpServers: z.boolean().optional(),
  enabledMcpjsonServers: z.array(z.string()).optional(),
  disabledMcpjsonServers: z.array(z.string()).optional(),
  enabledPlugins: z.record(z.boolean()).optional(),
  autoMemoryEnabled: z.boolean().optional(),
  cleanupPeriodDays: z.number().int().nonnegative().optional(),
  includeCoAuthoredBy: z.boolean().optional(),
  attribution: z.object({
    commit: z.string().optional(),
    pr: z.string().optional(),
    sessionUrl: z.union([z.string(), z.boolean()]).optional(),
  }).passthrough().optional(),
  sandbox: z.object({ enabled: z.boolean().optional() }).passthrough().optional(),
}).passthrough();
export type Settings = z.infer<typeof settingsSchema>;

export function findUnknownSettingsKeys(settings: Record<string, unknown>): string[] {
  return Object.keys(settings).filter((k) => !TOP_LEVEL_SETTINGS_KEYS.has(k));
}
