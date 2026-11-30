import { foldSearchQuery, rankSearchItems, scoreSearchTerms } from "@t3tools/shared/paletteSearch";


import { m, type MessageResolver } from "../../i18n/messages";

import type { SettingsPageTarget } from "./components/settings-page-targets";

/** What each page holds besides its row's label, so search finds a setting by its own name. */
const SETTINGS_SEARCH_TERMS = {
  account: [
    "i18n:sign_in_2",
    "i18n:sign_out",
    "i18n:login",
    "clerk",
    "i18n:connect_2",
  ],
  SettingsEnvironments: [
    "i18n:servers",
    "i18n:connections",
    "i18n:pair",
    "i18n:add_environment_2",
    "i18n:remote",
    "tailscale",
  ],
  SettingsNotifications: [
    "i18n:push",
    "i18n:alerts",
    "i18n:live_activity",
    "i18n:agent_activity",
  ],
  SettingsAppearance: [
    "i18n:theme",
    "i18n:dark_mode",
    "i18n:light_mode",
    "i18n:colors",
    "i18n:font_size",
    "i18n:text_size",
    "i18n:code_3",
    "i18n:diffs",
    "i18n:terminal_2",
    "i18n:word_break",
    "i18n:math",
    "i18n:tool_calls_in_chat",
    "i18n:hide_tool_calls",
    "i18n:commands_edits_searches",
    "i18n:work_log",
    "i18n:zen_2",
    "i18n:final_answers_only",
  ],
  SettingsNavigation: [
    "i18n:tabs_2",
    "i18n:tab_order",
    "i18n:reorder",
    "i18n:hide_tabs",
  ],
  SettingsKeyboard: [
    "i18n:return_key",
    "i18n:send_message_2",
    "i18n:new_line",
    "i18n:hardware_keyboard",
  ],
  SettingsVoice: [
    "i18n:microphone",
    "i18n:dictation",
    "i18n:transcription",
    "i18n:transcribe_on",
    "i18n:transcription_model",
    "i18n:this_device",
    "i18n:environment_6",
    "i18n:on_device",
    "i18n:audio_input",
    "i18n:preferred_microphone",
    "i18n:microphone_order",
    "i18n:bluetooth_2",
  ],
  SettingsScheduledTasks: [
    "i18n:automations",
    "i18n:schedule_2",
    "cron",
    "i18n:recurring",
    "i18n:webhook",
  ],
  SettingsProjectOverview: [
    "i18n:project_3",
    "i18n:overview",
    "i18n:checkouts",
    "i18n:delete_project",
  ],
  SettingsOrganization: [
    "i18n:language_2",
    "i18n:locale",
    "i18n:translation",
    "i18n:english",
    "i18n:project_grouping",
    "i18n:group_projects",
    "i18n:organization",
    "i18n:sidebar",
    "i18n:working_section",
    "i18n:new_threads",
    "i18n:last_project",
  ],
  SettingsThreads: [
    "i18n:new_threads",
    "i18n:default_workspace",
    "i18n:default_permissions",
    "i18n:access",
    "i18n:response_streaming",
    "i18n:preview_browser",
    "i18n:browser_access",
    "i18n:auto_settle",
    "i18n:settle",
    "i18n:snooze",
    "i18n:usage_limits",
    "i18n:auto_resume",
    "i18n:thread_behavior",
  ],
  SettingsFollowUp: [
    "i18n:follow_ups",
    "i18n:queue_2",
    "i18n:steer_2",
    "i18n:while_the_agent_is_running",
  ],
  SettingsArchive: [
    "i18n:archive_2",
    "i18n:archived",
    "i18n:restore",
    "i18n:unarchive_2",
  ],
  SettingsProviderAccounts: [
    "i18n:provider_accounts",
    "codex",
    "claude",
    "cursor",
    "opencode",
    "i18n:sign_in_2",
    "i18n:login",
    "i18n:auth",
  ],
  SettingsEnvironmentSourceControl: [
    "git",
    "i18n:pull_requests_2",
    "i18n:co_authors",
    "i18n:agent_credits",
    "i18n:default_branch",
    "i18n:automatically_pull",
    "i18n:clone_into_host_folders",
    "ghq",
  ],
  SettingsWorktrees: [
    "i18n:worktree",
    "i18n:branch_naming",
    "i18n:branch_prefix",
    "i18n:submodules",
    "i18n:start_from_remote",
  ],
  SettingsLabs: [
    "i18n:beta_2",
    "i18n:linked_environments",
    "i18n:link_machine",
    "i18n:fast_worktree_checkout",
    "i18n:clone_cache",
    "i18n:agent_feedback",
  ],
  SettingsEnvironmentMaintenance: [
    "i18n:updates",
    "i18n:provider_updates",
    "i18n:restart",
    "i18n:manage_environments",
  ],
  SettingsAbout: [
    "i18n:version",
    "i18n:diagnostics_2",
    "i18n:client_storage_2",
    "i18n:cache",
    "i18n:legal_3",
    "i18n:privacy",
    "i18n:terms",
    "i18n:open_source_licenses_2",
  ],
} satisfies Partial<Record<SettingsPageTarget | "account", readonly string[]>>;
const termsById: ReadonlyMap<string, readonly string[]> = new Map(
  Object.entries(SETTINGS_SEARCH_TERMS),
);

export interface SettingsSearchRow {
  readonly id: string;
  readonly label: string;
}

export interface SettingsSearchSection<Row extends SettingsSearchRow> {
  readonly title?: string;
  readonly rows: readonly Row[];
}

/**
 * Keeps the rows whose label, section, or page contents match `query`, in list order, and drops
 * sections left empty. Matching is the command palette's, so both searches agree.
 */
export function filterSettingsSections<
  Row extends SettingsSearchRow,
  Section extends SettingsSearchSection<Row>,
>(sections: readonly Section[], query: string, resolve: MessageResolver = m): Section[] {
  const normalizedQuery = foldSearchQuery(query);
  const rows = sections.flatMap((section) =>
    section.rows.map((row) => ({ row, section: section.title })),
  );
  const matched = normalizedQuery
    ? new Set(
        rankSearchItems(rows, ({ row, section }, options) =>
          scoreSearchTerms(
            normalizedQuery,
            [
              row.label,
              ...(section ? [section] : []),
              ...(termsById.get(row.id) ?? []).map((term) => resolve(term)),
            ],
            options,
          ),
        ).map(({ item }) => item.row),
      )
    : null;
  return sections.flatMap((section) => {
    const kept = matched ? section.rows.filter((row) => matched.has(row)) : section.rows;
    return kept.length ? [{ ...section, rows: kept }] : [];
  });
}
