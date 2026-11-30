

import { m, type MessageResolver } from "../../i18n/messages";
import { isWorkspaceCatalogPending, type WorkspaceState } from "../../state/workspaceModel";

export interface HomeEmptyState {
  readonly title: string;
  readonly detail: string;
  readonly loading: boolean;
  readonly showsAddEnvironment: boolean;
}

export function deriveHomeEmptyState(
  catalogState: WorkspaceState,
  projectCount: number,
  resolve: MessageResolver = m,
): HomeEmptyState {
  const emptyState = deriveEmptyState(catalogState, projectCount, resolve);
  return {
    ...emptyState,
    showsAddEnvironment: !emptyState.loading && !catalogState.hasReadyEnvironment,
  };
}

function deriveEmptyState(
  catalogState: WorkspaceState,
  projectCount: number,
  resolve: MessageResolver,
): Omit<HomeEmptyState, "showsAddEnvironment"> {
  if (catalogState.isLoadingConnections) {
    return {
      title: resolve("i18n:loading_environments"),
      detail: resolve("i18n:checking_saved_environments_on_this_device"),
      loading: true,
    };
  }

  if (!catalogState.hasConnections) {
    return {
      title: resolve("i18n:no_environments_connected"),
      detail: resolve("i18n:add_an_environment_to_load_projects_and_start_coding"),
      loading: false,
    };
  }

  if (
    (catalogState.connectionState === "available" ||
      catalogState.connectionState === "offline" ||
      catalogState.connectionState === "error" ||
      catalogState.connectionState === "unsupported") &&
    !catalogState.hasLoadedShellSnapshot
  ) {
    return {
      title:
        catalogState.connectionState === "unsupported"
          ? resolve("i18n:client_not_supported")
          : resolve("i18n:environment_unavailable"),
      detail:
        catalogState.connectionError ??
        resolve(
          "i18n:the_saved_environment_is_offline_check_the_url_or",
        ),
      loading: false,
    };
  }

  if (isWorkspaceCatalogPending(catalogState)) {
    return {
      title: catalogState.hasReadyEnvironment
        ? resolve("i18n:loading_threads")
        : resolve("i18n:connecting_to_environment_2"),
      detail: resolve("i18n:loading_projects_and_threads_from_the_saved_environment"),
      loading: true,
    };
  }

  if (projectCount === 0 && catalogState.hasLoadedShellSnapshot) {
    return {
      title: resolve("i18n:no_projects_found"),
      detail: resolve("i18n:the_connected_environment_did_not_report_any_projects"),
      loading: false,
    };
  }

  return {
    title: resolve("i18n:no_threads_yet"),
    detail: resolve(
      "i18n:create_a_task_to_start_a_new_coding_runtime",
    ),
    loading: false,
  };
}
