import { BLOCKING_EVENTS } from "./reference/hook-events.js";

export type HookOutcome = "success" | "block" | "non-blocking-error";

/** Code 0 : succès. Code 2 : blocage (si l'événement le permet). Autre code : erreur non bloquante. */
export function interpretExitCode(event: string, code: number): HookOutcome {
  if (code === 0) return "success";
  if (code === 2) return BLOCKING_EVENTS.has(event) ? "block" : "non-blocking-error";
  return "non-blocking-error";
}
