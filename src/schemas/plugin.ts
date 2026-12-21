import { z } from "zod";

/** `.claude-plugin/plugin.json` : seul `name` est obligatoire. */
export const pluginManifest = z.object({
  // Métadonnées
  $schema: z.string().optional(),
  name: z.string().min(1).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case attendu"),
  displayName: z.string().optional(),
  version: z.string().optional(),
  description: z.string().optional(),
  author: z.union([z.string(), z.object({ name: z.string(), email: z.string().optional(), url: z.string().optional() })]).optional(),
  homepage: z.string().optional(),
  repository: z.union([z.string(), z.record(z.unknown())]).optional(),
  license: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  metadata: z.record(z.unknown()).optional(),
  defaultEnabled: z.boolean().optional(),
  engines: z.record(z.string()).optional(),
  dependencies: z.union([z.array(z.string()), z.record(z.string())]).optional(),
  network: z.unknown().optional(),
  // Composants (chemins ou définitions inline)
  skills: z.unknown().optional(),
  commands: z.unknown().optional(),
  agents: z.unknown().optional(),
  hooks: z.unknown().optional(),
  mcpServers: z.unknown().optional(),
  lspServers: z.unknown().optional(),
  outputStyles: z.unknown().optional(),
  workflows: z.unknown().optional(),
  channels: z.unknown().optional(),
  types: z.unknown().optional(),
  userConfig: z.unknown().optional(),
  experimental: z.unknown().optional(),
}).strict();

export const PLUGIN_DEFAULT_DIRS = [
  "skills/", "commands/", "agents/", "hooks/hooks.json", ".mcp.json", ".lsp.json", "output-styles/",
  "workflows/", "themes/", "monitors/monitors.json", "bin/",
] as const;
