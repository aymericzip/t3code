import { errorDisplayMessage } from "@t3tools/client-runtime/errors";
import * as Dialog from "../../components/ui/Dialog";
import { useAtomRefresh, useAtomValue } from "@effect/atom-react";
import { squashAtomCommandFailure } from "@t3tools/client-runtime/state/runtime";
import { sourceControlClients } from "@t3tools/client-runtime/source-control-clients";
import { changeRequestTermKind } from "../../lib/changeRequestTerm";
import type { PullRequestDetail, PullRequestMergeMethod } from "@t3tools/contracts";
import { resolveProjectSettings } from "@t3tools/shared/projectSettings";
import { AsyncResult } from "effect/reactivity";
import { useMessages } from "../../i18n/messages";
import { useRef, useState } from "react";
import { View } from "react-native";
import { AppText as Text } from "../../components/ui/AppText";
import { Button } from "../../components/ui/Button";
import { SplitButton } from "../../components/ui/SplitButton";
import { useEnvironmentServerConfig } from "../../state/entities";
import { mobilePreferencesAtom, saveMobilePreferences } from "../../state/preferences";
import { composerPullRequests } from "../../state/pull-requests";
import { useAtomCommand } from "../../state/use-atom-command";
import {
  allowedMergeMethods,
  canPerformPullRequestAction,
  mergeUnavailableReason,
  MERGE_METHODS,
  mergeMethodKind,
  PR_ACTION_ICONS,
  pullRequestActionLabel,
  resolveMergeMethod,
} from "./pullRequestActions";
import { pullRequestStackMerge, singlePullRequestMergeAllowed } from "./pullRequestStack";
import { pullRequestTarget, type PullRequestParams } from "./usePullRequestDiff";
import { usePullRequestAction } from "./usePullRequestAction";
import { usePullRequestPermissions } from "./usePullRequestPermissions";
import { PullRequestGlyph } from "./pullRequestGlyphs";
import type { AppSymbolName } from "../../components/ui/AppSymbol";
import type { PullRequestStackState } from "./usePullRequestStack";


export function PullRequestMergeControls(props: {
  readonly pr: PullRequestDetail;
  readonly params: PullRequestParams;
  readonly stack: PullRequestStackState;
}) {
  const { pr, stack } = props;
  const translate = useMessages();
  const m = useMessages();
  const terminology = sourceControlClients.get(pr.provider).changeRequest;
  const target = pullRequestTarget(props.params);
  const permissions = usePullRequestPermissions(props.params, pr);
  const stateAction = usePullRequestAction(props.params, pr);
  const preferences = useAtomValue(mobilePreferencesAtom);
  const serverSettings = useEnvironmentServerConfig(target.environmentId)?.settings;
  const savePreferences = useAtomCommand(saveMobilePreferences);
  const runAction = useAtomCommand(composerPullRequests.runAction, { reportFailure: false });
  const refreshDetail = useAtomRefresh(composerPullRequests.detail(target));
  const refreshActivity = useAtomRefresh(composerPullRequests.activity(target));
  const [selectedMethod, setSelectedMethod] = useState<PullRequestMergeMethod | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const methods = allowedMergeMethods(pr);
  const method = resolveMergeMethod(
    pr,
    selectedMethod,
    serverSettings
      ? resolveProjectSettings(serverSettings, target.input.projectId).settings
          .pullRequestMergeMethod
      : null,
    AsyncResult.isSuccess(preferences) ? preferences.value.pullRequestMergeMethod : undefined,
  );
  const scope = stack.stack ? pullRequestStackMerge(stack.stack, pr.number, terminology, m) : null;
  const canMergeSingle = singlePullRequestMergeAllowed({
    supportsStackActions: stack.supportsStackActions,
    hasStack: stack.stack !== null,
    isFresh: stack.isFresh,
  });
  const checkingStack =
    permissions.connected && stack.supportsStackActions && !stack.isFresh && !stack.error;
  const reason =
    (!permissions.connected
      ? "Reconnect to merge."
      : mergeUnavailableReason(pr, permissions.canWrite, terminology, m)) ??
    (stack.stack
      ? !stack.supportsStackActions
        ? "This environment can display stacks but cannot merge them."
        : !stack.isFresh
          ? "Refresh the stack before merging."
          : scope?.reason
      : !canMergeSingle
        ? stack.error
          ? "Couldn't check stack membership. Refresh before merging."
          : "Checking stack membership…"
        : null);
  const canMerge = !busy && method !== undefined && !reason;
  const label = method
    ? scope && scope.layers.length > 1
      ? translate("i18n:kind_select_squash_squash_and_merge_stack_count_merge", { kind: mergeMethodKind(method), count: scope.layers.length })
      : m(MERGE_METHODS[method].title)
    : "Merge unavailable";
  const nextAction =
    pr.state === "closed" ? "reopen" : pr.state === "open" && pr.isDraft ? "ready" : null;
  // States the button itself names, instead of a reason line under it. Draft and
  // closed offer their way forward when the viewer can take it.
  const status: {
    label: string;
    icon: AppSymbolName;
    final?: boolean;
    action?: "ready" | "reopen";
  } | null =
    nextAction && stateAction.available(nextAction)
      ? {
          label: pullRequestActionLabel(nextAction, terminology, m),
          icon: PR_ACTION_ICONS[nextAction],
          final: nextAction === "reopen",
          action: nextAction,
        }
      : pr.state === "merged"
        ? {
            label: translate("i18n:merged_4"),
            icon: PullRequestGlyph.merged,
            final: true,
          }
        : pr.state === "closed"
          ? {
              label: translate("i18n:closed_5"),
              icon: PullRequestGlyph.closed,
              final: true,
            }
          : pr.isDraft
            ? {
                label: translate("i18n:draft_2"),
                icon: PullRequestGlyph.draft,
              }
            : pr.mergeability === "conflicting"
              ? { label: "Resolve conflicts to merge", icon: PullRequestGlyph.conflicting }
              : pr.autoMergeEnabled
                ? {
                    label: pr.autoMergeMethod
                      ? translate("i18n:auto_merge_pending_kind_select_squash_squash_merge_merge", { kind: mergeMethodKind(pr.autoMergeMethod), method: pr.autoMergeMethod })
                      : "Auto-merge pending",
                    icon: "clock",
                  }
                : checkingStack && !busy
                  ? { label: "Checking stack…", icon: PullRequestGlyph.merged }
                  : null;
  const autoAction = pr.autoMergeEnabled ? "disable-auto-merge" : "enable-auto-merge";
  // A stack auto-merge request on this layer also covers the open layers below it.
  const stackAutoMerge =
    stack.stack !== null &&
    stack.supportsStackActions &&
    stack.isFresh &&
    pr.capabilities.stackAutoMerge === true;
  const canAutoMerge =
    !busy &&
    (autoAction === "disable-auto-merge" ||
      (stack.stack ? stackAutoMerge && scope !== null && !scope.reason : canMergeSingle)) &&
    permissions.canWrite &&
    canPerformPullRequestAction(pr, autoAction);

  const perform = async (
    action: "merge" | "enable-auto-merge" | "disable-auto-merge",
    shownHeadSha: string | undefined,
  ) => {
    if (
      pending.current ||
      (action !== "disable-auto-merge" && !method) ||
      (action === "merge" ? !canMerge : !canAutoMerge)
    )
      return;
    pending.current = true;
    setBusy(true);
    const response = await runAction({
      ...target,
      input: {
        ...target.input,
        action,
        // A merge lands the head on screen and refuses one that moved; a stack pins its other layers.
        ...(action !== "disable-auto-merge" && shownHeadSha
          ? { expectedHeadSha: shownHeadSha }
          : {}),
        // A cancel needs no pinned heads, so it keeps the stack scope even while the stack refreshes.
        ...(stack.stack &&
        ((action === "enable-auto-merge" && stackAutoMerge) ||
          (action === "disable-auto-merge" &&
            stack.supportsStackActions &&
            pr.capabilities.stackAutoMerge === true))
          ? { stackNumber: stack.stack.number }
          : {}),
        ...(action === "enable-auto-merge" && method && stackAutoMerge && scope
          ? { expectedStackHeads: scope.heads, mergeMethod: method }
          : action === "merge" && method && stack.stack && scope
            ? {
                stackNumber: stack.stack.number,
                expectedStackHeads: scope.heads,
                mergeMethod: method,
              }
            : action === "merge" && method
              ? {
                  resolveMergeMethod: (fresh) => {
                    if (
                      !canPerformPullRequestAction(fresh, "merge") ||
                      !allowedMergeMethods(fresh).includes(method)
                    )
                      throw new Error(
                        translate("i18n:the_term_select_mr_merge_request_cr_change_request", { term: changeRequestTermKind(terminology) }),
                      );
                    return method;
                  },
                }
              : action === "enable-auto-merge" && method
                ? { mergeMethod: method }
                : {}),
      },
    });
    // A stack can partly merge before the provider reports a failure.
    if (!AsyncResult.isSuccess(response)) refreshDetail();
    refreshActivity();
    stack.refresh();
    pending.current = false;
    setBusy(false);
    if (AsyncResult.isFailure(response)) {
      const cause = squashAtomCommandFailure(response);
      Dialog.alert(
        "Couldn't complete the merge action",
        cause instanceof Error ? (errorDisplayMessage(cause) ?? cause.message) : "Try again.",
      );
    }
  };
  const confirm = (action: "merge" | "enable-auto-merge" | "disable-auto-merge") => {
    // The overview refreshes on focus, so the alert merges the head it was opened on.
    const shownHeadSha = pr.headSha;
    const title =
      action === "merge"
        ? scope && scope.layers.length > 1
          ? translate("i18n:count_plural_one_merge_count_stack_layers_other_merge", { count: scope.layers.length })
          : translate("i18n:merge_term_select_mr_merge_request_cr_change_request", { term: changeRequestTermKind(terminology) })
        : action === "enable-auto-merge"
          ? "Enable auto-merge?"
          : "Disable auto-merge?";
    const message =
      action === "merge" && scope
        ? translate("i18n:merge_layers_into_base_using_kind_select_squash_squash", { layers: scope.layers.map((layer) => `#${layer.number}`).join(" → "), base: stack.stack?.base ?? "", kind: mergeMethodKind(method), method: method ?? "", number: pr.number })
        : action === "enable-auto-merge" && stackAutoMerge && scope
          ? translate("i18n:merge_layers_into_base_using_kind_select_squash_squash_2", { layers: scope.layers.map((layer) => `#${layer.number}`).join(" → "), base: stack.stack?.base ?? "", kind: mergeMethodKind(method), method: method ?? "" })
          : action === "enable-auto-merge"
            ? translate("i18n:merge_number_using_kind_select_squash_squash_merge_merge", { number: pr.number, kind: mergeMethodKind(method), method: method ?? "" })
            : action === "disable-auto-merge"
              ? translate("i18n:stop_the_provider_from_automatically_merging_this_term_select", { term: changeRequestTermKind(terminology) })
              : translate("i18n:merge_number_into_branch_using_kind_select_squash_squash", { number: pr.number, branch: pr.baseBranch, kind: mergeMethodKind(method), method: method ?? "" });
    Dialog.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      {
        text:
          action === "merge"
            ? label
            : action === "enable-auto-merge"
              ? "Enable auto-merge"
              : "Disable auto-merge",
        onPress: () => void perform(action, shownHeadSha),
      },
    ]);
  };
  return (
    <View className="gap-2 border-t border-border-subtle p-3">
      <SplitButton
        label={
          busy || stateAction.busy
            ? "Working…"
            : !permissions.connected
              ? "Reconnect to merge"
              : (status?.label ?? label)
        }
        accessibilityLabel={
          status
            ? status.label
            : scope
              ? translate("i18n:count_plural_one_label_count_stack_layers_through_number", { label, count: scope.layers.length, number: pr.number })
              : label
        }
        icon={status?.icon ?? PullRequestGlyph.merged}
        disabled={status?.action ? stateAction.busy : !canMerge || status !== null}
        loading={busy || stateAction.busy || (!status?.action && checkingStack)}
        onPress={() =>
          status?.action ? void stateAction.perform(status.action) : confirm("merge")
        }
        menuTitle={"Merge options"}
        actions={
          status?.final
            ? []
            : [
                ...methods.map((id) => ({
                  id,
                  title: m(MERGE_METHODS[id].title),
                  state: id === method ? ("on" as const) : ("off" as const),
                  attributes: { disabled: !canMerge && !canAutoMerge },
                })),
                ...(canAutoMerge
                  ? [
                      {
                        id: autoAction,
                        title: pr.autoMergeEnabled
                          ? "Disable auto-merge"
                          : "Enable auto-merge",
                        image: "clock",
                      },
                    ]
                  : []),
              ]
        }
        onPressAction={(id) => {
          const selected = methods.find((method) => method === id);
          if (selected) {
            setSelectedMethod(selected);
            void savePreferences({ pullRequestMergeMethod: selected });
          } else if (id === autoAction && canAutoMerge) confirm(autoAction);
        }}
      />
      {permissions.connected && !status && reason ? (
        <Text className="px-1 text-xs text-foreground-muted">{reason}</Text>
      ) : null}
      {stack.error && stack.supportsStackActions ? (
        <Button label={"Retry stack lookup"} tone="text" onPress={stack.refresh} />
      ) : null}
    </View>
  );
}
