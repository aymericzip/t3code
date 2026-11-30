import type {
  PullRequestActivity,
  PullRequestCheck,
  PullRequestChecksState,
  PullRequestDetail,
  PullRequestListEntry,
  PullRequestMergeability,
} from "@t3tools/contracts";
import { messageWithValues } from "../../i18n/messages";

import type { AppSymbolName } from "../../components/ui/AppSymbol";
import { m, type MessageResolver } from "../../i18n/messages";
import { PullRequestGlyph } from "./pullRequestGlyphs";

const STATES = {
  open: {
    label: "i18n:open_5",
    icon: PullRequestGlyph.pullRequest,
    tint: "accent-adaptive-emerald-600-400",
    text: "text-adaptive-emerald-600-400",
    background: "bg-adaptive-emerald-500-a12-a16",
  },
  merged: {
    label: "i18n:merged_4",
    icon: PullRequestGlyph.merged,
    tint: "accent-adaptive-violet-600-400",
    text: "text-adaptive-violet-600-400",
    background: "bg-adaptive-violet-500-a12-a16",
  },
  closed: {
    label: "i18n:closed_5",
    icon: PullRequestGlyph.closed,
    tint: "accent-danger-foreground",
    text: "text-danger-foreground",
    background: "bg-danger",
  },
  draft: {
    label: "i18n:draft_2",
    icon: PullRequestGlyph.draft,
    tint: "accent-icon-muted",
    text: "text-foreground-muted",
    background: "bg-grouped-card",
  },
} satisfies Record<
  string,
  { label: string; icon: AppSymbolName; tint: string; text: string; background: string }
>;

export function pullRequestStatus(
  pr: Pick<PullRequestListEntry, "state" | "isDraft">,
  resolve: MessageResolver = m,
) {
  const status = STATES[pr.isDraft && pr.state === "open" ? "draft" : pr.state];
  return { ...status, label: resolve(status.label) };
}

export function pullRequestConflict(
  pr: {
    readonly state: PullRequestListEntry["state"];
    readonly isDraft: boolean;
    readonly mergeability?: PullRequestMergeability | undefined;
    readonly baseBranch?: string | undefined;
  },
  resolve: MessageResolver = m,
) {
  if (pr.state !== "open" || pr.isDraft || pr.mergeability !== "conflicting") return null;
  return {
    label: pr.baseBranch
      ? resolve(messageWithValues("i18n:conflicts_with_branch", { branch: pr.baseBranch }))
      : resolve("i18n:has_conflicts"),
  };
}

export function checkStatus(check: PullRequestCheck, resolve: MessageResolver = m) {
  switch (check.status) {
    case "success":
      return {
        label: resolve("i18n:passed"),
        icon: "checkmark.circle",
        tint: "accent-adaptive-emerald-600-400",
      } as const;
    case "failure":
      return {
        label: resolve("i18n:failed"),
        icon: "exclamationmark.circle",
        tint: "accent-danger-foreground",
      } as const;
    case "action-required":
      return {
        label: resolve("i18n:action_required"),
        icon: "exclamationmark.circle",
        tint: "accent-warning-foreground",
      } as const;
    case "pending":
      return {
        label: resolve("i18n:pending"),
        icon: "clock",
        tint: "accent-warning-foreground",
      } as const;
    case "cancelled":
      return {
        label: resolve("i18n:cancelled"),
        icon: "minus",
        tint: "accent-icon-muted",
      } as const;
    case "skipped":
      return {
        label: resolve("i18n:skipped"),
        icon: "slash.circle",
        tint: "accent-icon-muted",
      } as const;
    case "neutral":
      return {
        label: resolve("i18n:neutral"),
        icon: "minus",
        tint: "accent-icon-muted",
      } as const;
  }
}

export function isFailingCheck(check: PullRequestCheck) {
  return check.status === "failure" || check.status === "cancelled";
}

export function pullRequestChecksSummary(
  pr: Pick<PullRequestDetail, "checks">,
  resolve: MessageResolver = m,
) {
  const failed = pr.checks.filter(isFailingCheck).length;
  const required = pr.checks.filter((check) => check.status === "action-required").length;
  const pending = pr.checks.filter((check) => check.status === "pending").length;
  const passed = pr.checks.filter((check) => check.status === "success").length;
  const total = pr.checks.length;
  const count = total ? resolve(messageWithValues("i18n:passed_of_total", { passed, total })) : undefined;
  if (failed) {
    const failing = resolve(
      messageWithValues("i18n:count_plural_one_count_check_failing_other_count_checks", { count: failed }),
    );
    return {
      label: failing,
      title: failing,
      count,
      icon: "exclamationmark.circle",
      tint: "accent-danger-foreground",
    } as const;
  }
  if (required)
    return {
      label: resolve(
        messageWithValues("i18n:count_plural_one_count_needs_attention_other_count_need", { count: required }),
      ),
      title: resolve("i18n:checks_need_attention"),
      count: resolve(
        messageWithValues("i18n:count_plural_one_count_awaiting_action_other_count_awaiting", { count: required }),
      ),
      icon: "exclamationmark.circle",
      tint: "accent-warning-foreground",
    } as const;
  if (pending)
    return {
      label: resolve(
        messageWithValues("i18n:count_plural_one_count_pending_other_count_pending", { count: pending }),
      ),
      title: resolve("i18n:checks_running"),
      count: resolve(
        messageWithValues("i18n:count_plural_one_count_pending_other_count_pending", { count: pending }),
      ),
      icon: "clock",
      tint: "accent-warning-foreground",
    } as const;
  if (passed)
    return {
      label: resolve(messageWithValues("i18n:passed_of_total_passed", { passed, total })),
      title:
        passed === total ? resolve("i18n:all_checks_passed") : resolve("i18n:checks_completed"),
      count,
      icon: "checkmark.circle",
      tint: "accent-adaptive-emerald-600-400",
    } as const;
  return {
    label: total
      ? resolve(
          messageWithValues("i18n:count_plural_one_count_completed_other_count_completed", { count: total }),
        )
      : resolve("i18n:no_checks_reported"),
    title: total ? resolve("i18n:checks_completed") : resolve("i18n:no_checks_reported"),
    count,
    icon: "minus",
    tint: "accent-icon-muted",
  } as const;
}

// GitHub and Forgejo send uppercase review states; Bitbucket and GitCafe send lowercase.
export function normalizedReviewState(reviewState: string | null) {
  return reviewState?.toUpperCase().replaceAll("-", "_");
}

export function pullRequestReviewSummary(
  pr: Pick<PullRequestDetail, "reviewers">,
  activity: Pick<PullRequestActivity, "comments" | "commits"> | null,
  resolve: MessageResolver = m,
) {
  const latest = new Map<string, PullRequestActivity["comments"][number]>();
  const comments = new Map<string, PullRequestActivity["comments"][number]>();
  for (const review of activity?.comments ?? []) {
    const state = normalizedReviewState(review.reviewState);
    if (review.kind !== "review" || !state) continue;
    const key = review.author?.login ?? review.id;
    if (state === "COMMENTED") {
      const previous = comments.get(key);
      if (!previous || Date.parse(review.createdAt) >= Date.parse(previous.createdAt))
        comments.set(key, { ...review, reviewState: state });
      continue;
    }
    if (!["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(state)) continue;
    const previous = latest.get(key);
    if (!previous || Date.parse(review.createdAt) >= Date.parse(previous.createdAt))
      latest.set(key, { ...review, reviewState: state });
  }
  const newestCommit = Math.max(
    0,
    ...(activity?.commits.map((commit) => Date.parse(commit.committedDate)) ?? []),
  );
  const reviews = [
    ...[...latest.values()].filter((review) => review.reviewState !== "DISMISSED"),
    ...[...comments.entries()].filter(([key]) => !latest.has(key)).map(([, review]) => review),
  ].map((review) => ({
    ...review,
    outdated: review.reviewState === "APPROVED" && Date.parse(review.createdAt) < newestCommit,
  }));
  const requested = reviews.filter((review) => review.reviewState === "CHANGES_REQUESTED");
  const approved = reviews.filter(
    (review) => review.reviewState === "APPROVED" && !review.outdated,
  );
  if (requested.length)
    return {
      title: resolve("i18n:changes_requested"),
      count: resolve(
        messageWithValues("i18n:count_plural_one_count_reviewer_other_count_reviewers", { count: requested.length }),
      ),
      icon: "xmark.circle.fill",
      tint: "accent-danger-foreground",
      reviews,
    } as const;
  if (approved.length)
    return {
      title:
        approved.length === 1 && approved[0]?.author
          ? resolve(messageWithValues("i18n:approved_by_login", { login: approved[0].author.login }))
          : resolve("i18n:reviews_approved"),
      count: resolve(
        messageWithValues("i18n:count_plural_one_count_approved_other_count_approved", { count: approved.length }),
      ),
      icon: "checkmark.circle",
      tint: "accent-adaptive-emerald-600-400",
      reviews,
    } as const;
  const commented = reviews.filter((review) => review.reviewState === "COMMENTED");
  if (commented.length && !pr.reviewers.length)
    return {
      title: resolve("i18n:reviews_2"),
      count: resolve(
        messageWithValues("i18n:count_plural_one_count_commented_other_count_commented", { count: commented.length }),
      ),
      icon: "bubble.left",
      tint: "accent-icon-muted",
      reviews,
    } as const;
  return {
    title: pr.reviewers.length ? resolve("i18n:awaiting_review") : resolve("i18n:request_a_review"),
    count: pr.reviewers.length
      ? resolve(
          messageWithValues("i18n:count_plural_one_count_requested_other_count_requested", { count: pr.reviewers.length }),
        )
      : resolve("i18n:none_assigned"),
    icon: "person.2",
    tint: "accent-icon-muted",
    reviews,
  } as const;
}

export function pullRequestBranchSummary(
  pr: Pick<PullRequestDetail, "mergeability" | "baseComparison" | "behindBy" | "baseBranch">,
  resolve: MessageResolver = m,
) {
  if (pr.mergeability === "conflicting") return resolve("i18n:has_conflicts");
  if (pr.baseComparison === "behind")
    return pr.behindBy == null
      ? resolve(messageWithValues("i18n:behind_branch", { branch: pr.baseBranch }))
      : resolve(
          messageWithValues("i18n:count_plural_one_count_behind_branch_other_count_behind", { count: pr.behindBy, branch: pr.baseBranch }),
        );
  if (pr.baseComparison === "up-to-date") return resolve("i18n:up_to_date");
  return pr.mergeability === "mergeable"
    ? resolve("i18n:no_conflicts")
    : resolve("i18n:not_reported");
}

export function pullRequestChecksStatus(state: PullRequestChecksState) {
  if (state === "passing")
    return { icon: "checkmark.circle", tint: "accent-adaptive-emerald-600-400" } as const;
  if (state === "failing")
    return { icon: "xmark.circle.fill", tint: "accent-danger-foreground" } as const;
  return { icon: "clock", tint: "accent-warning-foreground" } as const;
}
