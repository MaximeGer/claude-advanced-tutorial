/** Fichiers de settings, de la plus forte priorité à la plus faible (doc, « Vue d'ensemble »). */
export const SETTINGS_LAYERS = [
  "managed", // managed-settings.json : politiques imposées par l'organisation
  "cli", //     --settings <fichier|json>
  "local", //   .claude/settings.local.json : surcharges personnelles, hors git
  "project", // .claude/settings.json : équipe, dans git
  "user", //    ~/.claude/settings.json : préférences personnelles
] as const;
export type SettingsLayer = (typeof SETTINGS_LAYERS)[number];

export const SETTINGS_FILES: Record<SettingsLayer, { path: string; scope: string; inGit: boolean }> = {
  managed: { path: "managed-settings.json", scope: "Organisation", inGit: false },
  cli: { path: "--settings", scope: "Lancement", inGit: false },
  local: { path: ".claude/settings.local.json", scope: "Vous, ce projet", inGit: false },
  project: { path: ".claude/settings.json", scope: "Équipe", inGit: true },
  user: { path: "~/.claude/settings.json", scope: "Vous, tous les projets", inGit: false },
};

export const PERMISSION_MODES = [
  "default", "acceptEdits", "plan", "auto", "dontAsk", "bypassPermissions",
] as const;

/** Modes acceptés par un sous-agent (`permissionMode`) : inclut `manual`, d'après le doc. */
export const AGENT_PERMISSION_MODES = [
  "default", "acceptEdits", "auto", "dontAsk", "bypassPermissions", "plan", "manual",
] as const;

export const EFFORT_LEVELS = ["low", "medium", "high", "xhigh"] as const;
/** Pour les sous-agents : « low à max ». */
export const AGENT_EFFORT_LEVELS = ["low", "medium", "high", "xhigh", "max"] as const;
