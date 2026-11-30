import { messageWithValues } from "../../i18n/messages";

import { m, type MessageResolver } from "../../i18n/messages";
import { runtimeConnectionErrorText } from "../connection/environmentStatusText";
import type { WorkspaceState } from "../../state/workspaceModel";

export interface WorkspaceConnectionStatusPresentation {
  readonly label: string;
  readonly showsProgress: boolean;
}

function shouldShowWorkspaceConnectionStatus(state: WorkspaceState): boolean {
  if (state.networkStatus === "offline") return true;
  if (state.hasReadyEnvironment) return state.hasSyncingConnectedEnvironment;
  return (
    state.connectionError !== null ||
    state.hasConnectingEnvironment ||
    state.hasPendingShellSnapshot ||
    (state.hasLoadedShellSnapshot && !state.hasReadyEnvironment)
  );
}

function workspaceConnectionStatusLabel(state: WorkspaceState, resolve: MessageResolver): string {
  if (state.networkStatus === "offline") return resolve("i18n:you_are_offline");
  if (state.hasReadyEnvironment && state.hasSyncingConnectedEnvironment) {
    return state.hasLoadedShellSnapshot
      ? resolve("i18n:syncing_threads")
      : resolve("i18n:loading_threads_2");
  }
  if (state.connectingEnvironments.length === 1) {
    return resolve(
      messageWithValues("i18n:reconnecting_to_environment_2", { environment: state.connectingEnvironments[0]!.environmentLabel }),
    );
  }
  if (state.connectingEnvironments.length > 1) {
    return resolve(
      messageWithValues("i18n:count_plural_one_reconnecting_count_environment_other_reconnecting_count", { count: state.connectingEnvironments.length }),
    );
  }
  const connectionError = runtimeConnectionErrorText(state);
  if (connectionError !== null) return connectionError;
  if (state.hasPendingShellSnapshot) {
    return state.hasLoadedShellSnapshot
      ? resolve("i18n:syncing_threads")
      : resolve("i18n:loading_threads_2");
  }
  return resolve("i18n:not_connected");
}

export function workspaceConnectionStatusPresentation(
  state: WorkspaceState,
  resolve: MessageResolver = m,
): WorkspaceConnectionStatusPresentation | null {
  if (!shouldShowWorkspaceConnectionStatus(state)) return null;
  return {
    label: workspaceConnectionStatusLabel(state, resolve),
    showsProgress:
      state.networkStatus !== "offline" &&
      (state.hasReadyEnvironment || state.connectionError === null) &&
      (state.connectingEnvironments.length > 0 || state.hasPendingShellSnapshot),
  };
}
