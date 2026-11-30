import type { ProjectScript } from "@t3tools/contracts";

/** @public */
export function projectScriptMenuLabel(script: ProjectScript): string {
  const name = script.name;
  if (script.runOnWorktreeCreate && script.runOnSettle) {
    return `${name} (setup, on settle)`;
  }
  if (script.runOnWorktreeCreate) return `${name} (setup)`;
  if (script.runOnSettle) return `${name} (on settle)`;
  return name;
}
