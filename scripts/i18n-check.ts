// @effect-diagnostics nodeBuiltinImport:off globalConsole:off - runs each app's local CLI.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

for (const app of ["web", "mobile", "desktop", "marketing"]) {
  const cwd = resolve(import.meta.dirname, "../apps", app);
  const result = spawnSync(process.execPath, ["node_modules/intlayer/dist/cjs/cli/script.cjs", "test"], {
    cwd, stdio: "inherit",
  });
  if (result.error) console.error(result.error);
  if (result.status !== 0) process.exitCode = 1;
}
