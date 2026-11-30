import * as Dialog from "../../components/ui/Dialog";
import type { ServerProvider } from "@t3tools/contracts";
import { CHATGPT_USAGE_URL, usesChatGptSharing } from "@t3tools/shared/usageLimits";
import { useMessages } from "../../i18n/messages";
import { Pressable, View } from "react-native";
import { tryOpenExternalUrl } from "../../lib/openExternalUrl";
import { AppText as Text } from "../../components/ui/AppText";
import { ProviderIcon } from "../../components/ProviderIcon";

export function ChatGptSharingStatus({ provider }: { provider: ServerProvider | null }) {
  const translate = useMessages();
  if (!usesChatGptSharing(provider)) return null;
  return (
    <View className="flex-row items-center justify-between gap-3 px-3 py-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={translate("i18n:chatgpt_token_sharing_is_active")}
        className="min-h-11 flex-row items-center gap-2"
        onPress={() => {
          Dialog.alert(
            translate("i18n:chatgpt_sharing_is_on"),
            [
              provider?.auth.email,
              translate("i18n:eligible_usage_uses_your_chatgpt_plan_credit_settings_and"),
              translate("i18n:fast_and_ultrafast_are_unavailable_with_this_chatgpt_connection"),
            ]
              .filter(Boolean)
              .join("\n\n"),
          );
        }}
      >
        <ProviderIcon provider="codex" size={14} />
        <Text className="text-xs text-foreground-muted">
          {"Using ChatGPT plan"}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        className="min-h-11 justify-center"
        onPress={() => void tryOpenExternalUrl(CHATGPT_USAGE_URL)}
      >
        <Text className="text-xs font-t3-medium text-primary">
          {"Manage usage"}
        </Text>
      </Pressable>
    </View>
  );
}
