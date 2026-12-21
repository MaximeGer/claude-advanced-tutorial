export const HOOK_EVENTS = [
  "SessionStart", "Setup", "UserPromptSubmit", "UserPromptExpansion", "PreSkillShellCommand",
  "PreToolUse", "PermissionRequest", "PermissionDenied", "PostToolUse", "PostToolUseFailure",
  "PostToolBatch", "Notification", "MessageDisplay", "SubagentStart", "SubagentStop", "TaskCreated",
  "TaskCompleted", "Stop", "StopFailure", "Interrupt", "TeammateIdle", "InstructionsLoaded",
  "ConfigChange", "CwdChanged", "DirectoryAdded", "FileChanged", "WorktreeCreate", "WorktreeRemove",
  "PreCompact", "PostCompact", "PreModelSwitch", "PostModelSwitch", "Elicitation", "ElicitationResult",
  "SessionEnd",
] as const;
export type HookEvent = (typeof HOOK_EVENTS)[number];

export const HOOK_TYPES = ["command", "http", "mcp_tool", "prompt", "agent"] as const;

/**
 * Événements où le code de sortie 2 BLOQUE. Le doc dit seulement « sur les événements qui le
 * permettent » : cette liste est une hypothèse prudente à vérifier dans la référence Hooks.
 */
export const BLOCKING_EVENTS: ReadonlySet<string> = new Set([
  "UserPromptSubmit", "PreToolUse", "PermissionRequest", "PostToolUse", "Stop", "SubagentStop",
]);
