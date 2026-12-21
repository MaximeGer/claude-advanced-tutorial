/**
 * Index des clés de settings.json par thème (source : doc "Claude Code : fichiers de configuration",
 * section « Index des clés par thème »). Ce n'est PAS la liste exhaustive officielle : voir
 * https://code.claude.com/docs/en/settings
 */
const sandboxKeys = [
  "enabled", "failIfUnavailable", "autoAllowBashIfSandboxed", "allowUnsandboxedCommands",
  "excludedCommands", "ignoreViolations", "allowAppleEvents", "allowNestedUserNamespaces",
  "allowNewRepositories", "enableWeakerNestedSandbox", "enableWeakerNetworkIsolation",
  "bwrapPath", "socatPath", "ripgrep",
].map((k) => `sandbox.${k}`);

const sandboxFs = ["allowRead", "allowWrite", "denyRead", "denyWrite", "disabled", "allowManagedReadPathsOnly"]
  .map((k) => `sandbox.filesystem.${k}`);
const sandboxNet = [
  "allowedDomains", "deniedDomains", "strictAllowlist", "allowManagedDomainsOnly", "allowLocalBinding",
  "allowUnixSockets", "allowAllUnixSockets", "allowMachLookup", "httpProxyPort", "socksProxyPort", "tlsTerminate",
].map((k) => `sandbox.network.${k}`);
const sandboxCreds = ["envVars", "files", "preset", "awsPairs", "sigv4", "allowPlaintextInject"]
  .map((k) => `sandbox.credentials.${k}`);

export const SETTINGS_KEYS_BY_THEME: Record<string, string[]> = {
  "Clés courantes": [
    "model", "fallbackModel", "availableModels", "effortLevel", "alwaysThinkingEnabled", "language",
    "outputStyle", "permissions.allow", "permissions.ask", "permissions.deny", "permissions.defaultMode",
    "permissions.additionalDirectories", "env", "hooks",
  ],
  Modèle: [
    "advisorModel", "availableModelsMatch", "deniedModels", "enforceAvailableModels", "fastMode",
    "fastModePerSessionOptIn", "maxEffortLevel", "modelOverrides", "modelPicker", "modelPricing",
    "modelSettings", "promptCacheTtl", "subagentPromptCacheTtl", "showThinkingSummaries",
    "switchModelsOnFlag", "ultracode",
  ],
  Permissions: [
    "permissions.blockReadsOutsideWorkingDirectories", "permissions.blockWritesOutsideWorkingDirectories",
    "permissions.denyInsteadOfPrompting", "permissions.disableBypassPermissionsMode", "autoMode",
    "autoMode.classifyAllShell", "disableAutoMode", "useAutoModeDuringPlan", "skipAutoPermissionPrompt",
    "skipDangerousModePermissionPrompt", "skipWebFetchPreflight", "permissionExplainerEnabled",
  ],
  Sandbox: [...sandboxKeys, ...sandboxFs, ...sandboxNet, ...sandboxCreds],
  MCP: [
    "enableAllProjectMcpServers", "enabledMcpjsonServers", "disabledMcpjsonServers", "allowedMcpServers",
    "deniedMcpServers", "managedMcpServers", "allowManagedMcpServersOnly", "allowAllClaudeAiMcps",
    "disableClaudeAiConnectors", "desktopMcpServersListScope",
  ],
  "Plugins et skills": [
    "enabledPlugins", "extraKnownMarketplaces", "strictKnownMarketplaces", "blockedMarketplaces",
    "pluginConfigs", "prependPlugins", "appendPlugins", "skillOverrides", "skillListingBudgetFraction",
    "skillListingMaxDescChars", "disableBundledSkills", "disableSkillShellExecution",
    "syncClaudeAiPlugins", "syncClaudeAiSkills",
  ],
  "Mémoire et contexte": [
    "autoMemoryEnabled", "autoMemoryDirectory", "claudeMd", "claudeMdExcludes", "autoCompactEnabled",
    "autoCompactWindow", "idleCompaction", "precomputeCompactionEnabled", "fileCheckpointingEnabled",
    "cleanupPeriodDays", "plansDirectory", "respectGitignore",
  ],
  "Git et worktrees": [
    "attribution.commit", "attribution.pr", "attribution.sessionUrl", "includeCoAuthoredBy",
    "includeGitInstructions", "prUrlTemplate", "worktree.baseRef", "worktree.bgIsolation",
    "worktree.location", "worktree.sparsePaths", "worktree.symlinkDirectories",
  ],
  Hooks: ["disableAllHooks", "allowManagedHooksOnly", "allowedHttpHookUrls", "httpHookAllowedEnvVars"],
  Authentification: [
    "apiKeyHelper", "awsAuthRefresh", "awsCredentialExport", "gcpAuthRefresh", "otelHeadersHelper",
    "customHeadersHelper", "forceLoginMethod", "forceLoginOrgUUID", "forceLoginGatewayUrl",
    "enforceAnthropicSignIn",
  ],
  Interface: [
    "theme", "tui", "viewMode", "verbose", "editorMode", "statusLine", "defaultShell", "spinnerTipsEnabled",
    "spinnerTipsOverride", "spinnerVerbs", "showTurnDuration", "timeFormat", "timeZone",
    "preferredNotifChannel", "prefersReducedMotion", "syntaxHighlightingDisabled", "voice",
  ],
  "Mises à jour": [
    "autoUpdatesChannel", "minimumVersion", "requiredMinimumVersion", "requiredMaximumVersion",
    "companyAnnouncements",
  ],
};

/** Toutes les clés (chemins pointés inclus). */
export const ALL_SETTINGS_KEYS: string[] = Object.values(SETTINGS_KEYS_BY_THEME).flat();

/** Clés de premier niveau : `sandbox.network.x` → `sandbox`. `$schema` est toujours toléré. */
export const TOP_LEVEL_SETTINGS_KEYS: Set<string> = new Set([
  "$schema",
  ...ALL_SETTINGS_KEYS.map((k) => k.split(".")[0]!),
]);
