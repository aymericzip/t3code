import type {
  EnvironmentId,
  SourceControlAppAccess,
  SourceControlAppAccessInput,
} from "@t3tools/contracts";
import { appSignInTargetForRemote } from "@t3tools/client-runtime/source-control-clients";
import type { AtomCommandResult } from "@t3tools/client-runtime/state/runtime";
import { messageWithValues } from "../../i18n/messages";
import { tryOpenExternalUrl } from "../../lib/openExternalUrl";

import * as Dialog from "../../components/ui/Dialog";
import { m } from "../../i18n/messages";

/**
 * After a clone, suggests installing the forge app on the repository's owner when the server is
 * signed in with it but the app does not reach the repository.
 */
export async function suggestAppAccessForRemote(
  check: (value: {
    readonly environmentId: EnvironmentId;
    readonly input: SourceControlAppAccessInput;
  }) => Promise<AtomCommandResult<SourceControlAppAccess, unknown>>,
  environmentId: EnvironmentId,
  remoteUrl: string,
): Promise<void> {
  const target = appSignInTargetForRemote(remoteUrl);
  if (target === null) return;
  const result = await check({ environmentId, input: target.input });
  if (result._tag !== "Success" || result.value.status !== "not-covered") return;
  const owner = target.input.repository.split("/")[0] ?? target.input.repository;
  Dialog.alert(
    m(messageWithValues("i18n:give_app_access_to_owner", { app: target.appSignIn.appName, owner })),
    m(
      messageWithValues("i18n:it_isn_t_installed_there_so_github_requests_for", { repository: target.input.repository }),
    ),
    [
      { text: m("i18n:not_now"), style: "cancel" },
      {
        text: m("i18n:install"),
        onPress: () => void tryOpenExternalUrl(target.appSignIn.installUrl, "provider-auth"),
      },
    ],
  );
}
