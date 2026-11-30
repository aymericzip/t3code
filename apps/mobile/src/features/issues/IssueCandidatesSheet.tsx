import { LegendList } from "@legendapp/list/react-native";
import { useMessages } from "../../i18n/messages";
import type { ReactNode } from "react";
import { Platform, View } from "react-native";

import { AppActivityIndicator } from "../../components/ui/AppActivityIndicator";
import { AppText as Text } from "../../components/ui/AppText";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { SelectionRow } from "../../components/ui/SelectionRow";
import { NativeScrollView } from "../../native/NativeScrollViewMarker";
import { PullRequestSearchSheet } from "../pull-requests/PullRequestSearchSheet";

interface Candidate {
  readonly key: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly leading: ReactNode;
  readonly selected: boolean;
}

/** The searchable checklist behind the label and assignee pickers. */
export function IssueCandidatesSheet(props: {
  readonly title: string;
  readonly noun: "labels" | "people";
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  readonly candidates: ReadonlyArray<Candidate>;
  readonly allowed: boolean;
  readonly notice: string | null;
  readonly pending: boolean;
  readonly loadError: string | null;
  readonly onRetry: () => void;
  readonly truncated: boolean;
  readonly onToggle: (key: string) => void;
}) {
  const translate = useMessages();
  const labels = props.noun === "labels";
  const searching = props.query.trim().length > 0;
  return (
    <PullRequestSearchSheet
      title={props.title}
      placeholder={labels ? "Search labels" : "Search people"}
      closeAccessibilityLabel={translate("i18n:close_title", { title: props.title.toLowerCase() })}
      clearAccessibilityLabel={"Clear search"}
      query={props.query}
      onQueryChange={props.onQueryChange}
    >
      {({ paddingBottom }) => (
        <LegendList
          renderScrollComponent={NativeScrollView}
          data={props.candidates}
          keyExtractor={(candidate) => candidate.key}
          extraData={props.candidates}
          estimatedItemSize={64}
          recycleItems
          className="flex-1"
          contentInsetAdjustmentBehavior="automatic"
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom }}
          ListHeaderComponent={
            props.notice ? (
              <View className="items-start gap-2 pb-3">
                <Text className="text-xs text-foreground-muted">{props.notice}</Text>
                {props.loadError && props.candidates.length > 0 ? (
                  <Button label={"Retry"} size="compact" onPress={props.onRetry} />
                ) : null}
              </View>
            ) : undefined
          }
          renderItem={({ item, index }) => (
            <SelectionRow
              title={item.title}
              {...(item.subtitle ? { subtitle: item.subtitle } : {})}
              role="checkbox"
              selected={item.selected}
              disabled={!props.allowed}
              isFirst={index === 0}
              isLast={index === props.candidates.length - 1}
              leading={item.leading}
              onPress={() => props.onToggle(item.key)}
            />
          )}
          ListEmptyComponent={
            props.pending ? (
              <AppActivityIndicator className="my-8" />
            ) : (
              <View>
                <EmptyState
                  title={
                    props.loadError
                      ? labels
                        ? "Couldn't load labels"
                        : "Couldn't load people"
                      : searching
                        ? labels
                          ? "No matching labels"
                          : "No matching people"
                        : labels
                          ? "This tracker has no labels"
                          : "Nobody can be assigned here"
                  }
                  detail={
                    props.loadError ??
                    (searching
                      ? "Try another name."
                      : "Add them on the tracker to use them here.")
                  }
                  variant="plain"
                />
                {props.loadError ? <Button label={"Retry"} onPress={props.onRetry} /> : null}
              </View>
            )
          }
          ListFooterComponent={
            props.truncated ? (
              <Text className="py-4 text-xs text-foreground-muted">
                {labels
                  ? "More labels exist than are listed here."
                  : "More people exist than are listed here."}
              </Text>
            ) : undefined
          }
        />
      )}
    </PullRequestSearchSheet>
  );
}
