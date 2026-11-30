import { messageWithValues, useMessages } from "../../i18n/messages";
import { Button } from "../../components/ui/Button";
import { AppActivityIndicator } from "../../components/ui/AppActivityIndicator";
import { ConnectionTraceId } from "./ConnectionTraceId";
import {
  connectionErrorText,
  type EnvironmentConnectionPhase,
  type EnvironmentConnectionPresentation,
} from "@t3tools/client-runtime/connection";
import { SymbolView } from "../../components/ui/AppSymbol";
import { View } from "react-native";

import { AppText as Text } from "../../components/ui/AppText";
import type { MessageResolver } from "../../i18n/messages";

function noticeTitle(
  phase: EnvironmentConnectionPhase,
  environmentLabel: string,
  awaitingApproval: boolean,
  resolve: MessageResolver,
): string {
  const environment = environmentLabel;
  if (awaitingApproval)
    return resolve(messageWithValues("i18n:waiting_for_environment_to_approve_this_device", { environment }));
  switch (phase) {
    case "offline":
      return resolve("i18n:you_are_offline");
    case "connecting":
      return resolve(messageWithValues("i18n:connecting_to_environment", { environment }));
    case "reconnecting":
      return resolve(messageWithValues("i18n:reconnecting_to_environment", { environment }));
    case "unsupported":
      return resolve("i18n:client_not_supported");
    case "error":
      return resolve(messageWithValues("i18n:environment_is_unavailable", { environment }));
    case "available":
      return resolve(messageWithValues("i18n:environment_is_disconnected", { environment }));
    case "connected":
      return "";
  }
}

type ConnectionNoticeResource = "preview" | "review" | "terminal";

const OFFLINE_DETAIL = {
  preview: "i18n:cached_data_remains_available_the_preview_will_load_when",
  review: "i18n:cached_data_remains_available_the_review_will_load_when",
  terminal: "i18n:cached_data_remains_available_the_terminal_will_load_when",
} satisfies Record<ConnectionNoticeResource, string>;

const CONNECTING_DETAIL = {
  preview: "i18n:the_preview_will_load_as_soon_as_the_environment",
  review: "i18n:the_review_will_load_as_soon_as_the_environment",
  terminal: "i18n:the_terminal_will_load_as_soon_as_the_environment",
} satisfies Record<ConnectionNoticeResource, string>;

const RECONNECT_DETAIL = {
  preview: "i18n:reconnect_the_environment_to_load_the_preview",
  review: "i18n:reconnect_the_environment_to_load_the_review",
  terminal: "i18n:reconnect_the_environment_to_load_the_terminal",
} satisfies Record<ConnectionNoticeResource, string>;

function noticeDetail(
  phase: EnvironmentConnectionPhase,
  resource: ConnectionNoticeResource,
  error: string | null,
  awaitingApproval: boolean,
  resolve: MessageResolver,
): string {
  if (error && awaitingApproval) return error;
  if (error) {
    return phase === "reconnecting"
      ? resolve(messageWithValues("i18n:the_app_will_keep_retrying_automatically_error", { error }))
      : error;
  }

  switch (phase) {
    case "offline":
      return resolve(OFFLINE_DETAIL[resource]);
    case "connecting":
    case "reconnecting":
      return resolve(CONNECTING_DETAIL[resource]);
    case "unsupported":
      return resolve("i18n:use_compatible_versions_of_the_app_and_server_to");
    case "available":
    case "error":
      return resolve(RECONNECT_DETAIL[resource]);
    case "connected":
      return "";
  }
}

export function EnvironmentConnectionNotice(props: {
  readonly environmentLabel: string;
  readonly connection: EnvironmentConnectionPresentation;
  readonly resource: ConnectionNoticeResource;
  readonly onRetry: () => void;
}) {
  
  const m = useMessages();
  const isRetrying =
    props.connection.phase === "connecting" || props.connection.phase === "reconnecting";

  return (
    <View className="flex-1 items-center justify-center px-8">
      <View className="max-w-[320px] items-center gap-3">
        {isRetrying ? (
          <AppActivityIndicator size="small" colorClassName={"accent-icon-muted"} />
        ) : (
          <SymbolView
            name={props.connection.phase === "offline" ? "wifi.slash" : "bolt.horizontal.circle"}
            size={24}
            tintColorClassName={"accent-icon-muted"}
            type="monochrome"
          />
        )}

        <Text className="text-center text-lg font-t3-bold text-foreground">
          {noticeTitle(
            props.connection.phase,
            props.environmentLabel,
            props.connection.awaitingApproval === true,
            m,
          )}
        </Text>
        <Text className="text-center text-sm leading-normal text-foreground-muted">
          {noticeDetail(
            props.connection.phase,
            props.resource,
            connectionErrorText(props.connection),
            props.connection.awaitingApproval === true,
            m,
          )}
          {props.connection.traceId ? (
            <ConnectionTraceId traceId={props.connection.traceId} />
          ) : null}
        </Text>

        {props.connection.phase !== "offline" && props.connection.phase !== "unsupported" ? (
          <View className="mt-1">
            <Button label={"Retry now"} tone="secondary" onPress={props.onRetry} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
