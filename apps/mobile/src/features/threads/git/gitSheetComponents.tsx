import { sourceControlClients } from "@t3tools/client-runtime/source-control-clients";
import { changeRequestTermKind } from "../../../lib/changeRequestTerm";
import { SymbolView } from "../../../components/ui/AppSymbol";
import { messageWithValues } from "../../../i18n/messages";
import type { ComponentProps } from "react";
import { View } from "react-native";
import { Button } from "../../../components/ui/Button";
import type { MessageResolver } from "../../../i18n/messages";

export function SheetActionButton(props: {
  readonly icon: ComponentProps<typeof SymbolView>["name"];
  readonly label: string;
  readonly disabled?: boolean;
  readonly tone?: "primary" | "secondary" | "danger";
  readonly onPress: () => void;
}) {
  return (
    <View className="flex-1">
      <Button {...props} fullWidth />
    </View>
  );
}

export function menuItemIconName(
  icon: "commit" | "push" | "pr",
): ComponentProps<typeof SymbolView>["name"] {
  if (icon === "commit") return "checkmark.circle";
  if (icon === "push") return "arrow.up.circle";
  return "arrow.up.right.circle";
}

export function statusSummary(
  gitStatus: {
    readonly isRepo?: boolean;
    readonly hasWorkingTreeChanges?: boolean;
    readonly workingTree?: { readonly files: readonly { readonly path: string }[] };
    readonly aheadCount?: number;
    readonly behindCount?: number;
    readonly pr?: { readonly state?: string; readonly number?: number } | null;
    readonly sourceControlProvider?: { readonly kind: string } | null;
  } | null,
  resolve: MessageResolver,
): string {
  if (!gitStatus) {
    return resolve("i18n:loading_branch_status");
  }

  if (!gitStatus.isRepo) {
    return resolve("i18n:not_a_git_repository_2");
  }

  const parts: string[] = [];
  if (gitStatus.hasWorkingTreeChanges) {
    const fileCount = gitStatus.workingTree?.files.length ?? 0;
    parts.push(
      resolve(
        messageWithValues("i18n:count_plural_one_count_file_changed_other_count_files", { count: fileCount }),
      ),
    );
  } else {
    parts.push(resolve("i18n:clean"));
  }
  if ((gitStatus.aheadCount ?? 0) > 0) {
    parts.push(
      resolve(
        messageWithValues("i18n:count_plural_one_count_ahead_other_count_ahead", { count: gitStatus.aheadCount }),
      ),
    );
  }
  if ((gitStatus.behindCount ?? 0) > 0) {
    parts.push(
      resolve(
        messageWithValues("i18n:count_plural_one_count_behind_other_count_behind", { count: gitStatus.behindCount }),
      ),
    );
  }
  if (gitStatus.pr?.state === "open") {
    const term = changeRequestTermKind(
      sourceControlClients.get(gitStatus.sourceControlProvider?.kind).changeRequest,
    );
    parts.push(
      resolve(
        messageWithValues("i18n:term_select_mr_mr_number_open_cr_change_request", { term, number: gitStatus.pr.number }),
      ),
    );
  }

  return parts.join(" \u00b7 ");
}
