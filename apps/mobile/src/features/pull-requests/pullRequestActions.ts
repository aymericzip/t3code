import {
  sourceControlClients,
  type ChangeRequestTerminology,
} from "@t3tools/client-runtime/source-control-clients";
import type {
  PullRequestAction,
  PullRequestDetail,
  PullRequestMergeMethod,
  SourceControlProviderKind,
} from "@t3tools/contracts";
import { messageWithValues } from "../../i18n/messages";

import type { AppSymbolName } from "../../components/ui/AppSymbol";
import { m, type MessageResolver } from "../../i18n/messages";
import { changeRequestTermKind } from "../../lib/changeRequestTerm";
import { PullRequestGlyph } from "./pullRequestGlyphs";

type ActionDetail = Pick<
  PullRequestDetail,
  "state" | "isDraft" | "mergeability" | "autoMergeEnabled" | "workflowApprovalsRequired"
> & {
  readonly capabilities: Pick<
    PullRequestDetail["capabilities"],
    "actions" | "mergeMethods" | "updateMethods" | "deleteBranch"
  >;
  readonly viewerPermissions: Pick<
    PullRequestDetail["viewerPermissions"],
    "actions" | "updateMethods"
  >;
  readonly mergeCapabilities: PullRequestDetail["mergeCapabilities"];
};

export const MERGE_METHODS = {
  squash: {
    title: "i18n:squash_and_merge",
    description: "i18n:combine_the_commits_into_one_commit",
  },
  merge: {
    title: "i18n:create_a_merge_commit",
    description: "i18n:keep_the_commits_and_add_a_merge_commit",
  },
  rebase: {
    title: "i18n:rebase_and_merge",
    description: "i18n:add_the_commits_without_a_merge_commit",
  },
  "fast-forward": {
    title: "i18n:fast_forward_merge",
    description: "i18n:add_the_commits_as_they_are_needs_the_branch",
  },
} as const satisfies Record<PullRequestMergeMethod, { title: string; description: string }>;

/** Select key for a merge method in translated sentences; ICU keys cannot contain "-". */
export function mergeMethodKind(method: PullRequestMergeMethod | undefined) {
  return method === "fast-forward" ? "fastForward" : (method ?? "other");
}

export function pullRequestActionLabel(
  action: PullRequestAction,
  terminology: ChangeRequestTerminology,
  resolve: MessageResolver = m,
): string {
  const term = changeRequestTermKind(terminology);
  switch (action) {
    case "merge":
      return resolve(
        messageWithValues("i18n:merge_term_select_mr_merge_request_cr_change_request_2", { term }),
      );
    case "ready":
      return resolve("i18n:mark_ready_for_review");
    case "draft":
      return resolve("i18n:convert_to_draft");
    case "close":
      return resolve(
        messageWithValues("i18n:close_term_select_mr_merge_request_cr_change_request", { term }),
      );
    case "reopen":
      return resolve(
        messageWithValues("i18n:reopen_term_select_mr_merge_request_cr_change_request", { term }),
      );
    case "update-branch":
      return resolve("i18n:update_branch");
    case "enable-auto-merge":
      return resolve("i18n:enable_auto_merge");
    case "disable-auto-merge":
      return resolve("i18n:disable_auto_merge");
    case "revert":
      return resolve(
        messageWithValues("i18n:create_revert_term_select_mr_merge_request_cr_change", { term }),
      );
    case "delete-branch":
      return resolve("i18n:delete_branch");
    case "approve-workflows":
      return resolve("i18n:approve_workflows");
  }
}

export const PR_ACTION_ICONS = {
  merge: PullRequestGlyph.merged,
  ready: "checkmark.circle",
  draft: "pencil",
  close: "xmark",
  reopen: "arrow.clockwise",
  "update-branch": "arrow.up.circle",
  "enable-auto-merge": "clock",
  "disable-auto-merge": "xmark",
  revert: "arrow.uturn.backward",
  "delete-branch": "trash",
  "approve-workflows": "checkmark",
} as const satisfies Record<PullRequestAction, AppSymbolName>;

export function allowedMergeMethods(pr: ActionDetail) {
  return pr.capabilities.mergeMethods.filter((method) => pr.mergeCapabilities[method]);
}

export function resolveMergeMethod(
  pr: ActionDetail,
  selected: PullRequestMergeMethod | null,
  projectDefault: PullRequestMergeMethod | null,
  lastUsed: PullRequestMergeMethod | undefined,
) {
  const methods = allowedMergeMethods(pr);
  return (
    [selected, projectDefault, lastUsed, "squash" as const].find(
      (method) => method != null && methods.includes(method),
    ) ?? methods[0]
  );
}

export function allowedUpdateMethods(pr: ActionDetail) {
  return (pr.capabilities.updateMethods ?? []).filter((method) =>
    pr.viewerPermissions.updateMethods?.includes(method),
  );
}

export function canPerformPullRequestAction(pr: ActionDetail, action: PullRequestAction) {
  if (!pr.capabilities.actions.includes(action) || !pr.viewerPermissions.actions.includes(action))
    return false;
  if (action === "reopen") return pr.state === "closed";
  if (action === "revert") return pr.state === "merged";
  if (action === "delete-branch")
    return pr.state !== "open" && pr.capabilities.deleteBranch === true;
  if (pr.state !== "open") return false;
  switch (action) {
    case "update-branch":
      return allowedUpdateMethods(pr).length > 0;
    case "approve-workflows":
      return (pr.workflowApprovalsRequired ?? 0) > 0;
    case "ready":
      return pr.isDraft;
    case "draft":
      return !pr.isDraft;
    case "merge":
      return !pr.isDraft && pr.mergeability !== "conflicting" && allowedMergeMethods(pr).length > 0;
    case "enable-auto-merge":
      return !pr.isDraft && pr.autoMergeEnabled === false && allowedMergeMethods(pr).length > 0;
    case "disable-auto-merge":
      return pr.autoMergeEnabled === true;
    default:
      return true;
  }
}

export function mergeUnavailableReason(
  pr: ActionDetail,
  connectionAllowsWrites: boolean,
  terminology: ChangeRequestTerminology,
  resolve: MessageResolver = m,
) {
  const term = changeRequestTermKind(terminology);
  if (pr.state === "merged")
    return resolve(
      messageWithValues("i18n:this_term_select_mr_merge_request_cr_change_request", { term }),
    );
  if (pr.state === "closed")
    return resolve(
      messageWithValues("i18n:reopen_this_term_select_mr_merge_request_cr_change", { term }),
    );
  if (!connectionAllowsWrites) return resolve("i18n:this_environment_connection_is_read_only");
  if (!pr.capabilities.actions.includes("merge"))
    return resolve("i18n:this_provider_does_not_support_merging_here");
  if (!pr.viewerPermissions.actions.includes("merge"))
    return resolve(
      messageWithValues("i18n:your_account_cannot_merge_this_term_select_mr_merge", { term }),
    );
  if (pr.isDraft) return resolve("i18n:mark_this_draft_ready_for_review_before_merging");
  if (pr.mergeability === "conflicting")
    return resolve("i18n:resolve_the_branch_conflicts_before_merging");
  if (!allowedMergeMethods(pr).length)
    return resolve("i18n:this_repository_has_no_available_merge_methods");
  return null;
}

export const openOnProviderLabel = (
  provider: SourceControlProviderKind,
  resolve: MessageResolver = m,
) => resolve(messageWithValues("i18n:open_on_provider", { provider: sourceControlClients.get(provider).label }));
