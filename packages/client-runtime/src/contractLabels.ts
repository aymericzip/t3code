/**
 * Translatable copies of the English labels in `@t3tools/contracts` helpers. Same ids, same
 * English; apps call these instead of the contracts helpers so the text follows the UI language.
 */
import {
  type BrowserImportFailureReason,
  isRuntimeModeAbove,
  managedCapabilityDenial as contractsManagedCapabilityDenial,
  managedUpdatesDenial as contractsManagedUpdatesDenial,
  type ManagedPolicySummary,
  type ProjectCloneSnapshot,
  type ProjectCloneStage,
  type ProviderRuntimeModeLimit,
  type RuntimeMode,
  type WorktreeSetupStageId,
  worktreeSetupStageLabel as contractsWorktreeSetupStageLabel,
} from "@t3tools/contracts";
import type { IdleCompactionMode } from "@t3tools/contracts/settings";

// Contracts decides each stage's English label; this table only makes that text translatable.
const WORKTREE_SETUP_STAGE_LABELS: Readonly<Record<string, string>> = {
  "Fetch base branch": "Fetch base branch",
  "Check out files": "Check out files",
  "Init submodules": "Init submodules",
  "Run setup script": "Run setup script",
  "Start agent": "Start agent",
};

/** @public */
export function worktreeSetupStageLabel(id: WorktreeSetupStageId): string {
  const english = contractsWorktreeSetupStageLabel(id);
  return WORKTREE_SETUP_STAGE_LABELS[english] ?? english;
}

const PROJECT_CLONE_STAGE_LABELS: Record<ProjectCloneStage, string> = {
  connecting: "Connecting",
  counting: "Counting objects",
  receiving: "Receiving objects",
  resolving: "Resolving deltas",
  checkout: "Checking out files",
};

/** @public */
export function projectCloneStageLabel(stage: ProjectCloneStage): string {
  return PROJECT_CLONE_STAGE_LABELS[stage];
}

/** @public */
export function projectCloneProgressSummary(
  snapshot: Pick<ProjectCloneSnapshot, "stage" | "percent" | "detail" | "stalled">,
): string {
  const parts = [projectCloneStageLabel(snapshot.stage)];
  if (snapshot.percent !== null) parts.push(`${snapshot.percent}%`);
  // The detail carries git's last transfer speed, which a stall makes a lie.
  if (snapshot.stalled) parts.push("Stalled");
  else if (snapshot.detail) parts.push(snapshot.detail);
  return parts.join(" · ");
}

/** @public */
export function managedUpdatesMessage(organization: string): string {
  return `${organization} manages T3 Code updates.`;
}

/** @public */
export function managedNightlyDeniedMessage(organization: string): string {
  return `${organization} manages T3 Code updates. Only stable releases can be installed.`;
}

/** @public */
export function managedUpdatesDenial(
  summary: ManagedPolicySummary | undefined,
): string | undefined {
  return summary !== undefined && contractsManagedUpdatesDenial(summary) !== undefined
    ? managedUpdatesMessage(summary.organization)
    : undefined;
}

/** @public */
export function managedRuntimeModeCeilingMessage(
  organization: string,
  ceiling: RuntimeMode,
): string {
  switch (ceiling) {
    case "approval-required":
      return `${organization} limits threads to Supervised.`;
    case "auto-accept-edits":
      return `${organization} limits threads to Auto-accept edits.`;
    case "auto":
      return `${organization} limits threads to Auto.`;
    case "full-access":
      return `${organization} limits threads to Full access.`;
  }
}

/** @public */
export function managedRuntimeModeDenial(
  summary: ManagedPolicySummary | undefined,
  mode: RuntimeMode,
): string | undefined {
  const ceiling = summary?.limits?.maxRuntimeMode;
  return summary !== undefined && ceiling !== undefined && isRuntimeModeAbove(mode, ceiling)
    ? managedRuntimeModeCeilingMessage(summary.organization, ceiling)
    : undefined;
}

/** Why a provider cannot run `mode` in the current folder, or undefined when it can. */
export function providerRuntimeModeLimitMessage(
  limits: ReadonlyArray<ProviderRuntimeModeLimit> | undefined,
  mode: RuntimeMode,
): string | undefined {
  const limit = limits?.find((candidate) => candidate.mode === mode);
  if (limit === undefined) return undefined;
  // Only Claude's auto mode reports limits today.
  switch (limit.reason) {
    case "managed-settings":
      return "Your organization's Claude settings turn auto mode off.";
    case "user-settings":
      return "Your Claude settings turn auto mode off.";
    case "project-settings":
      return "This project's Claude settings turn auto mode off.";
    case "settings":
      return "Claude's settings turn auto mode off.";
  }
}

export type ManagedCapability =
  | "remoteClients"
  | "connect"
  | "webhookTasks"
  | "browserCookieImport"
  | "previewTunnel"
  | "worktreeLayoutCommands";

function managedCapabilityDeniedMessage(
  organization: string,
  capability: ManagedCapability,
): string {
  switch (capability) {
    case "remoteClients":
      return `${organization}'s policy does not allow connecting from other devices.`;
    case "connect":
      return `${organization}'s policy does not allow T3 Connect.`;
    case "webhookTasks":
      return `${organization}'s policy does not allow webhook tasks.`;
    case "browserCookieImport":
      return `${organization}'s policy does not allow importing browser cookies.`;
    case "previewTunnel":
      return `${organization}'s policy does not allow opening this machine's local servers on other devices.`;
    case "worktreeLayoutCommands":
      return `${organization}'s policy does not allow project worktree layout commands.`;
  }
}

/** @public */
export function managedCapabilityDenial(
  summary: ManagedPolicySummary | undefined,
  capability: ManagedCapability,
): string | undefined {
  return summary !== undefined &&
    contractsManagedCapabilityDenial(summary, capability) !== undefined
    ? managedCapabilityDeniedMessage(summary.organization, capability)
    : undefined;
}

const IDLE_COMPACTION_MODE_LABELS: Record<IdleCompactionMode | "default", string> = {
  default: "Use default",
  onReturn: "When you return",
  beforeCacheExpires: "Before the cache expires (beta)",
  off: "Never",
};

/** @public Labels for `IDLE_COMPACTION_MODES` values, plus the per-instance "default". */
export function idleCompactionModeLabel(mode: IdleCompactionMode | "default"): string {
  return IDLE_COMPACTION_MODE_LABELS[mode];
}

const BROWSER_IMPORT_FAILURE_MESSAGES: Record<BrowserImportFailureReason, string> = {
  notInstalled: "Not installed on this machine.",
  needsKeychainApproval: "Needs Keychain access to read its cookies.",
  keychainItemMissing:
    "No encryption key in your Keychain. Sign in to that browser once, then retry.",
  needsFullDiskAccess:
    "Give T3 Code Full Disk Access in System Settings → Privacy & Security, then retry.",
  browserRunning: "Quit the browser first so its cookie database can be read.",
  unsupportedPlatform: "Importing from this browser isn't possible on this platform.",
  keychainUnavailable:
    "The system keyring could not be accessed. Make sure your desktop keyring is running and unlocked, then retry.",
  unknownSource: "That browser is no longer available to import from.",
  unknownSourceProfile: "That browser profile no longer exists.",
  sessionUnavailable: "The target profile could not be opened.",
  profileNotSaved: "The cookies were imported, but the new profile couldn't be saved. Try again.",
  profileLimitReached:
    "You've reached the profile limit. Delete a profile or import into an existing one.",
  readFailed: "The browser's cookie database could not be read.",
};

/** @public `BROWSER_IMPORT_FAILURE_COPY[reason]`, translated. */
export function browserImportFailureMessage(reason: BrowserImportFailureReason): string {
  return BROWSER_IMPORT_FAILURE_MESSAGES[reason];
}

// The server's source-control discovery hints, in the same English; commands and URLs stay as is.
const INSTALL_HINTS = [
  `Install Git from ${"https://git-scm.com/downloads"} or with your package manager.`,
  `Install Jujutsu with ${"`brew install jj`"} or from ${"https://github.com/jj-vcs/jj"}.`,
  `Install the GitHub command-line tool (${"`gh`"}) via ${"https://cli.github.com/"} or your package manager (for example ${"`brew install gh`"}).`,
  `Install the GitLab command-line tool (${"`glab`"}) from ${"https://gitlab.com/gitlab-org/cli"} or your package manager (for example ${"`brew install glab`"}).`,
  `Install the Azure command-line tools (${"`az`"}), then enable Azure DevOps support with ${"`az extension add --name azure-devops`"}.`,
  "Add a Bitbucket token in Settings → Source control & issues.",
  `Install the Origin CLI with ${"`curl -fsSL https://downloads.cursor.com/origin/install.sh | sh`"}, then run ${"`origin auth login`"}.`,
  `Install ${"`fj`"} 0.6 or later from ${"https://codeberg.org/forgejo-contrib/forgejo-cli"} and run ${"`fj --host <server-url> auth add-token`"}, or install ${"`gt`"} 2.0 or later from ${"https://gitea.com/gitea/cli"} and run ${"`gt auth login --host <server-url>`"} for each Forgejo or Gitea server.`,
  `Install the GitCafe CLI with ${"`bun install -g @gitcafe/cli`"}, then run ${"`cafe auth login --host https://git.cafe/api`"}, save a token in Settings, or set ${"CAFE_TOKEN"} on the server.`,
  `Install the TanStack Source CLI with ${"`curl -fsSL https://source.tanstack.com/install | sh`"}, then run ${"`src auth login --web --hostname source.tanstack.com`"}, save a token in Settings, or set ${"SRC_TOKEN"} on the server.`,
];

/** @public A source-control `installHint`, translated when it is one of the server's fixed hints. */
export function sourceControlInstallHintText(hint: string): string {
  const known = INSTALL_HINTS.find((entry) => entry === hint);
  return known === undefined ? hint : known;
}
