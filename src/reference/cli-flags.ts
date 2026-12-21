/** Arguments de `claude`, regroupés comme dans le doc (source : référence CLI). */
export const CLI_FLAGS_BY_CATEGORY: Record<string, string[]> = {
  "Sortie non interactive": [
    "--print", "--output-format", "--input-format", "--json-schema", "--max-turns", "--max-budget-usd",
    "--verbose", "--include-partial-messages", "--include-hook-events", "--forward-subagent-text",
    "--replay-user-messages", "--prompt-suggestions", "--no-session-persistence", "--betas",
  ],
  Session: [
    "--continue", "--resume", "--fork-session", "--session-id", "--name", "--from-pr", "--bg", "--exec",
    "--worktree", "--tmux", "--autocompact", "--allow-account-switch",
  ],
  Modèle: ["--model", "--effort", "--fallback-model", "--advisor"],
  "Prompt système": [
    "--system-prompt", "--system-prompt-file", "--append-system-prompt", "--append-system-prompt-file",
    "--append-subagent-system-prompt", "--append-subagent-system-prompt-file", "--system-prompt-snapshot",
    "--exclude-dynamic-system-prompt-sections",
  ],
  "Permissions et outils": [
    "--permission-mode", "--permission-prompts", "--permission-prompt-tool", "--allowedTools",
    "--disallowedTools", "--tools", "--dangerously-skip-permissions", "--allow-dangerously-skip-permissions",
  ],
  Configuration: [
    "--settings", "--setting-sources", "--add-dir", "--mcp-config", "--strict-mcp-config", "--plugin-dir",
    "--plugin-url", "--agent", "--agents", "--disable-slash-commands", "--channels",
    "--dangerously-load-development-channels",
  ],
  Dépannage: ["--debug", "--debug-file", "--bare", "--safe-mode", "--restricted", "--init", "--init-only", "--maintenance", "--version"],
  "Cloud et interface": [
    "--cloud", "--remote", "--teleport", "--environment", "--ref", "--metadata", "--correlation-id",
    "--remote-control", "--remote-control-session-name-prefix", "--desktop", "--ide", "--chrome",
    "--no-chrome", "--teammate-mode", "--ax-screen-reader",
  ],
};

/** Alias courts documentés. */
export const CLI_SHORT_FLAGS: Record<string, string> = {
  "-p": "--print", "-c": "--continue", "-r": "--resume", "-n": "--name", "-w": "--worktree", "-v": "--version",
};

/** Obsolètes d'après le doc. */
export const CLI_DEPRECATED_FLAGS = ["--advisor", "--remote"] as const;

export const CLI_COMMANDS = [
  "update", "install", "doctor", "auth", "setup-token", "mcp", "plugin", "agents", "attach", "logs", "stop",
  "respawn", "rm", "purge", "import", "auto-mode", "daemon", "remote-control", "ultrareview", "gateway",
  "self-hosted-runner", "self-hosted-agent-proxy",
] as const;

export const ALL_CLI_FLAGS: string[] = Object.values(CLI_FLAGS_BY_CATEGORY).flat();
