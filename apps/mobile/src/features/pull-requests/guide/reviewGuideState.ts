import type { PullRequestReviewGuideResult } from "@t3tools/contracts";


import { m, type MessageResolver } from "../../../i18n/messages";

export function reviewGuideState(data: PullRequestReviewGuideResult | null) {
  const guide = data?.guide ?? null;
  return {
    guide,
    running: data?.run?._tag === "Running",
    stale: guide !== null && data?.currentHeadSha != null && guide.headSha !== data.currentHeadSha,
    failure:
      data?.run?._tag === "Failed" && data.run.headSha === data.currentHeadSha
        ? data.run.detail
        : null,
  };
}

export function guideNoticeState(
  state: {
    readonly data: PullRequestReviewGuideResult | null;
    readonly isPending: boolean;
    readonly running: boolean;
    readonly startError: string | null;
    readonly error: string | null;
  },
  resolve: MessageResolver = m,
) {
  const { guide, stale, failure } = reviewGuideState(state.data);
  if (state.running) {
    return {
      kind: "writing" as const,
      title: resolve("i18n:rewriting_guide"),
      description: guide
        ? resolve("i18n:you_can_keep_reading_this_guide_while_the_agent")
        : resolve(
            "i18n:an_agent_is_reading_the_change_and_writing_the",
          ),
      action: guide ? resolve("i18n:rewriting") : resolve("i18n:writing_guide"),
    };
  }
  const error = state.startError ?? failure;
  if (error) {
    return {
      kind: "failed" as const,
      title: resolve("i18n:could_not_write_guide"),
      description: error,
      action: resolve("i18n:try_again_2"),
    };
  }
  if (state.error) {
    return {
      kind: "unavailable" as const,
      title: resolve("i18n:could_not_refresh_guide"),
      description: state.error,
      action: resolve("i18n:try_again_2"),
    };
  }
  if (!state.data) {
    return {
      kind: "loading" as const,
      title: resolve("i18n:review_guide"),
      description: resolve("i18n:checking_for_a_saved_guide"),
      action: resolve("i18n:loading_guide"),
    };
  }
  if (stale) {
    return {
      kind: "stale" as const,
      title: resolve("i18n:new_changes_since_this_guide"),
      description: resolve(
        "i18n:you_can_read_the_previous_guide_or_rewrite_it",
      ),
      action: resolve("i18n:rewrite_guide"),
    };
  }
  return {
    kind: guide ? ("ready" as const) : ("empty" as const),
    title: resolve("i18n:review_guide"),
    description: resolve(
      "i18n:get_a_tour_of_the_change_with_code_excerpts",
    ),
    action: resolve("i18n:write_guide"),
  };
}
