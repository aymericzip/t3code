import { StackActions, useNavigation } from "@react-navigation/native";
import { LocalizedMessage, useMessages } from "../../i18n/messages";
import { useState } from "react";
import { View } from "react-native";
import { AppText as Text } from "../../components/ui/AppText";
import { PullRequestCardGroup, PullRequestCardRow } from "./PullRequestControls";
import { pullRequestLayerParams } from "./pullRequestStack";
import { pullRequestStatus } from "./pullRequestStatus";
import type { PullRequestParams } from "./usePullRequestDiff";
import type { PullRequestStackState } from "./usePullRequestStack";
import { PullRequestGlyph } from "./pullRequestGlyphs";
import { withKnownPullRequestSummary } from "../../state/use-thread-pr";

export function PullRequestStackCard(props: {
  readonly params: PullRequestParams;
  readonly state: PullRequestStackState;
}) {
  const navigation = useNavigation();
  const translate = useMessages();
  const m = useMessages();
  const [expanded, setExpanded] = useState(false);
  const stack = props.state.stack;
  if (!stack) {
    const summary =
      props.params.initialSummary?.number === props.params.number
        ? props.params.initialSummary.stack
        : undefined;
    if (!summary) return null;
    return (
      <PullRequestCardGroup>
        <PullRequestCardRow
          title={translate("i18n:stack")}
          icon={PullRequestGlyph.stack}
          value={translate("i18n:position_of_total", { position: summary.position, total: summary.size })}
          last
        />
      </PullRequestCardGroup>
    );
  }
  const position = stack.layers.findIndex((layer) => layer.number === props.params.number) + 1;
  return (
    <PullRequestCardGroup>
      <PullRequestCardRow
        title={translate("i18n:stack")}
        icon={PullRequestGlyph.stack}
        value={translate("i18n:position_of_total", { position, total: stack.layers.length })}
        accessibilityLabel={
          props.state.isFresh
            ? translate("i18n:stack_position_of_total", { position, total: stack.layers.length })
            : translate("i18n:stack_position_of_total_showing_saved_stack", { position, total: stack.layers.length })
        }
        expanded={expanded}
        onPress={() => setExpanded(!expanded)}
        last={!expanded}
      />
      {expanded ? (
        <View>
          {stack.layers.map((layer, index) => {
            const selected = layer.number === props.params.number;
            const status = pullRequestStatus(
              { state: layer.state, isDraft: layer.isDraft === true },
              m,
            );
            return (
              <View key={layer.number} className={selected ? "bg-thread-selected" : undefined}>
                <PullRequestCardRow
                  title={layer.title ?? layer.headBranch}
                  icon={status.icon}
                  tint={status.tint}
                  value={
                    selected ? translate("i18n:current") : status.label
                  }
                  detail={`#${layer.number} · ${translate("i18n:position_of_total", { position: index + 1, total: stack.layers.length })}`}
                  onPress={
                    selected
                      ? undefined
                      : () =>
                          navigation.dispatch(
                            StackActions.push(
                              "PullRequest",
                              withKnownPullRequestSummary(
                                pullRequestLayerParams(props.params, layer.number),
                              ),
                            ),
                          )
                  }
                  last={index === stack.layers.length - 1}
                />
              </View>
            );
          })}
          <Text className="px-4 py-3 text-xs text-foreground-muted">
            <LocalizedMessage id="base_value1_open_a_layer_to_review_it_or" values={{ value1: stack.base }} />
          </Text>
        </View>
      ) : null}
    </PullRequestCardGroup>
  );
}
