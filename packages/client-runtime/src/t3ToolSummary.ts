import type { T3McpToolSummaryAction } from "@t3tools/shared/t3McpToolPresentation";

export interface T3ToolSummaryCall {
  readonly input: unknown;
  readonly output: unknown;
  readonly outcome: "completed" | "failed" | "unfinished";
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function id(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

interface ToolResult {
  readonly data?: Record<string, unknown>;
  readonly failed: boolean;
}

function readResult(value: unknown, depth = 0): ToolResult {
  if (depth > 4) return { failed: false };
  if (typeof value === "string") {
    try {
      return readResult(JSON.parse(value), depth + 1);
    } catch {
      return { failed: false };
    }
  }
  if (Array.isArray(value)) {
    let data: ToolResult["data"];
    let failed = false;
    for (const block of value) {
      const record = asRecord(block);
      const text = record?.text ?? asRecord(record?.content)?.text;
      const result = readResult(asRecord(text)?.text ?? text, depth + 1);
      data ??= result.data;
      failed ||= result.failed;
    }
    return { ...(data ? { data } : {}), failed };
  }
  const record = asRecord(value);
  if (!record) return { failed: false };
  const failed =
    record.isError === true ||
    record.is_error === true ||
    (typeof record._tag === "string" && /(?:Error|Failure)$/.test(record._tag)) ||
    record.error != null;
  const content = record.structuredContent ?? record.content;
  if (content !== undefined) {
    const result = readResult(content, depth + 1);
    return { ...(result.data ? { data: result.data } : {}), failed: failed || result.failed };
  }
  return { data: record, failed };
}

function readInput(value: unknown): Record<string, unknown> | undefined {
  const input = readResult(value).data;
  // Historical Cursor items retain the MCP args envelope.
  return input && typeof input.toolName === "string" ? asRecord(input.args) : input;
}

/** MCP errors can be returned as data even when the provider completed the tool call. */
export function t3ToolResultIndicatesFailure(output: unknown): boolean {
  return readResult(output).failed;
}

// A row's static past-tense verb ("Opened a pull request") is wrong when the call reports another outcome.
export function t3ToolOutcomeLabel(
  action: T3McpToolSummaryAction,
  call: T3ToolSummaryCall,
): string | undefined {
  if (
    action !== "create-pr" &&
    action !== "merge-pr" &&
    action !== "write-pr-guides" &&
    action !== "ci-rerun"
  ) {
    return undefined;
  }
  const output = readResult(call.output).data;
  const contradicted =
    action === "create-pr"
      ? output?.created === false
      : action === "merge-pr"
        ? output?.state === undefined
          ? readInput(call.input)?.auto === true
          : output.state !== "merged"
        : action === "write-pr-guides"
          ? Array.isArray(output?.guides) &&
            output.guides.some((guide) => asRecord(guide)?.outcome === "failed")
          : Array.isArray(output?.checks) &&
            (output.checks.length === 0 ||
              output.checks.some((check) => asRecord(check)?.rerun !== true));
  return contradicted ? summarizeT3ToolCalls(action, [call]).label : undefined;
}

function countEntities(ids: ReadonlyArray<string | undefined>): number {
  return (
    new Set(ids.filter((value) => value !== undefined)).size +
    ids.filter((value) => value === undefined).length
  );
}

/** One PR per single call; a batch counts what its result reports. Null when a count was lost. */
function pullRequestCount(
  calls: ReadonlyArray<{
    readonly input: Record<string, unknown> | undefined;
    readonly output: Record<string, unknown> | undefined;
  }>,
  countKey: "linkedCount" | "unlinkedCount",
): number | null {
  let count = 0;
  for (const call of calls) {
    const reported = call.output?.[countKey];
    if (typeof reported === "number") count += reported;
    else if (call.input?.url !== undefined || call.input?.number !== undefined) count += 1;
    // A batch result too large to compact loses its count, so the label drops the number.
    else return null;
  }
  return count;
}

export function summarizeT3ToolCalls(
  action: T3McpToolSummaryAction,
  calls: ReadonlyArray<T3ToolSummaryCall>,
): { label: string; failedCount: number } {
  const results = calls.map((call) => {
    const result = readResult(call.output);
    return {
      input: readInput(call.input),
      output: result.data,
      outcome: result.failed ? ("failed" as const) : call.outcome,
    };
  });
  const completed = results.filter((call) => call.outcome === "completed");
  let failedCount = results.filter((call) => call.outcome === "failed").length;
  const done = completed.length > 0;
  const selected = done ? completed : results;
  const entityIds = (key: string) =>
    selected.map((call) => id(call.output?.[key]) ?? id(call.input?.[key]));
  const projectIds = selected.map(
    (call) => id(call.output?.id) ?? id(call.output?.projectId) ?? id(call.input?.projectId),
  );
  const threadIds = selected.map(
    (call) =>
      id(call.output?.threadId) ??
      id(asRecord(call.output?.thread)?.threadId) ??
      id(call.input?.threadId),
  );
  let label: string;
  switch (action) {
    case "delegate": {
      const count = countEntities(entityIds("taskId"));
      label = done
        ? count === 1
          ? `Delegated ${count} task`
          : `Delegated ${count} tasks`
        : count === 1
          ? `Tried to delegate ${count} task`
          : `Tried to delegate ${count} tasks`;
      break;
    }
    case "thread-interrupt": {
      const count = countEntities(threadIds);
      label = done
        ? count === 1
          ? `Requested interrupts for ${count} thread`
          : `Requested interrupts for ${count} threads`
        : count === 1
          ? `Tried to interrupt ${count} thread`
          : `Tried to interrupt ${count} threads`;
      break;
    }
    case "workflow-stop": {
      const count = countEntities(entityIds("subagentId"));
      label = done
        ? count === 1
          ? `Requested stops for ${count} workflow`
          : `Requested stops for ${count} workflows`
        : count === 1
          ? `Tried to stop ${count} workflow`
          : `Tried to stop ${count} workflows`;
      break;
    }
    case "task-cancel": {
      const count = countEntities(entityIds("taskId"));
      label = done
        ? count === 1
          ? `Requested cancellation of ${count} task`
          : `Requested cancellation of ${count} tasks`
        : count === 1
          ? `Tried to cancel ${count} task`
          : `Tried to cancel ${count} tasks`;
      break;
    }
    case "schedule-create": {
      const count = countEntities(entityIds("scheduledTaskId"));
      label = done
        ? count === 1
          ? `Scheduled ${count} task`
          : `Scheduled ${count} tasks`
        : count === 1
          ? `Tried to schedule ${count} task`
          : `Tried to schedule ${count} tasks`;
      break;
    }
    case "schedule-update": {
      const count = countEntities(entityIds("scheduledTaskId"));
      label = done
        ? count === 1
          ? `Updated ${count} scheduled task`
          : `Updated ${count} scheduled tasks`
        : count === 1
          ? `Tried to update ${count} scheduled task`
          : `Tried to update ${count} scheduled tasks`;
      break;
    }
    case "schedule-delete": {
      const count = countEntities(entityIds("scheduledTaskId"));
      label = done
        ? count === 1
          ? `Requested deletion of ${count} scheduled task`
          : `Requested deletion of ${count} scheduled tasks`
        : count === 1
          ? `Tried to delete ${count} scheduled task`
          : `Tried to delete ${count} scheduled tasks`;
      break;
    }
    case "schedule-run": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Requested ${count} scheduled task run`
          : `Requested ${count} scheduled task runs`
        : count === 1
          ? `Tried to request ${count} scheduled task run`
          : `Tried to request ${count} scheduled task runs`;
      break;
    }
    case "thread-fork": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Requested ${count} thread fork`
          : `Requested ${count} thread forks`
        : count === 1
          ? `Tried to request ${count} thread fork`
          : `Tried to request ${count} thread forks`;
      break;
    }
    case "thread-merge": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Requested ${count} context merge`
          : `Requested ${count} context merges`
        : count === 1
          ? `Tried to request ${count} context merge`
          : `Tried to request ${count} context merges`;
      break;
    }
    case "thread-update": {
      const count = countEntities(threadIds);
      label = done
        ? count === 1
          ? `Updated ${count} thread`
          : `Updated ${count} threads`
        : count === 1
          ? `Tried to update ${count} thread`
          : `Tried to update ${count} threads`;
      break;
    }
    case "queue-read": {
      const count = countEntities(entityIds("queuedRunId"));
      label = done
        ? count === 1
          ? `Read ${count} queued message`
          : `Read ${count} queued messages`
        : count === 1
          ? `Tried to read ${count} queued message`
          : `Tried to read ${count} queued messages`;
      break;
    }
    case "queue-edit": {
      const count = countEntities(entityIds("queuedRunId"));
      label = done
        ? count === 1
          ? `Edited ${count} queued message`
          : `Edited ${count} queued messages`
        : count === 1
          ? `Tried to edit ${count} queued message`
          : `Tried to edit ${count} queued messages`;
      break;
    }
    case "queue-cancel": {
      const count = countEntities(entityIds("queuedRunId"));
      label = done
        ? count === 1
          ? `Requested cancellation of ${count} queued run`
          : `Requested cancellation of ${count} queued runs`
        : count === 1
          ? `Tried to cancel ${count} queued run`
          : `Tried to cancel ${count} queued runs`;
      break;
    }
    case "queue-reorder": {
      const count = countEntities(entityIds("queuedRunId"));
      label = done
        ? count === 1
          ? `Reordered ${count} queued run`
          : `Reordered ${count} queued runs`
        : count === 1
          ? `Tried to reorder ${count} queued run`
          : `Tried to reorder ${count} queued runs`;
      break;
    }
    case "queue-steer": {
      const count = countEntities(entityIds("queuedRunId"));
      label = done
        ? count === 1
          ? `Requested steering with ${count} queued message`
          : `Requested steering with ${count} queued messages`
        : count === 1
          ? `Tried to steer with ${count} queued message`
          : `Tried to steer with ${count} queued messages`;
      break;
    }
    case "question-read": {
      const count = countEntities(entityIds("requestId"));
      label = done
        ? count === 1
          ? `Read ${count} pending question request`
          : `Read ${count} pending question requests`
        : count === 1
          ? `Tried to read ${count} pending question request`
          : `Tried to read ${count} pending question requests`;
      break;
    }
    case "question-respond": {
      const count = countEntities(entityIds("requestId"));
      label = done
        ? count === 1
          ? `Answered ${count} pending question request`
          : `Answered ${count} pending question requests`
        : count === 1
          ? `Tried to answer ${count} pending question request`
          : `Tried to answer ${count} pending question requests`;
      break;
    }
    case "secret-request": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Asked for ${count} secret`
          : `Asked for ${count} secrets`
        : count === 1
          ? `Tried to ask for ${count} secret`
          : `Tried to ask for ${count} secrets`;
      break;
    }
    case "worktree-handoff": {
      const count = countEntities(entityIds("worktreePath"));
      label = done
        ? count === 1
          ? `Handed off to ${count} worktree`
          : `Handed off to ${count} worktrees`
        : count === 1
          ? `Tried to hand off to ${count} worktree`
          : `Tried to hand off to ${count} worktrees`;
      break;
    }
    case "project-read": {
      const count = countEntities(projectIds);
      label = done
        ? count === 1
          ? `Read ${count} project`
          : `Read ${count} projects`
        : count === 1
          ? `Tried to read ${count} project`
          : `Tried to read ${count} projects`;
      break;
    }
    case "project-create": {
      const count = countEntities(projectIds);
      label = done
        ? count === 1
          ? `Registered ${count} project`
          : `Registered ${count} projects`
        : count === 1
          ? `Tried to register ${count} project`
          : `Tried to register ${count} projects`;
      break;
    }
    case "project-update": {
      const count = countEntities(projectIds);
      label = done
        ? count === 1
          ? `Updated ${count} project`
          : `Updated ${count} projects`
        : count === 1
          ? `Tried to update ${count} project`
          : `Tried to update ${count} projects`;
      break;
    }
    case "project-delete": {
      const count = countEntities(projectIds);
      label = done
        ? count === 1
          ? `Deleted ${count} project`
          : `Deleted ${count} projects`
        : count === 1
          ? `Tried to delete ${count} project`
          : `Tried to delete ${count} projects`;
      break;
    }
    case "project-clone": {
      const count = countEntities(entityIds("cwd"));
      label = done
        ? count === 1
          ? `Cloned ${count} repository`
          : `Cloned ${count} repositories`
        : count === 1
          ? `Tried to clone ${count} repository`
          : `Tried to clone ${count} repositories`;
      break;
    }
    case "environment-link": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Asked to link ${count} environment`
          : `Asked to link ${count} environments`
        : count === 1
          ? `Tried to ask to link ${count} environment`
          : `Tried to ask to link ${count} environments`;
      break;
    }
    case "environment-unlink": {
      const count = countEntities(entityIds("environmentId"));
      label = done
        ? count === 1
          ? `Forgot ${count} linked environment`
          : `Forgot ${count} linked environments`
        : count === 1
          ? `Tried to forget ${count} linked environment`
          : `Tried to forget ${count} linked environments`;
      break;
    }
    case "attachment-prepare": {
      const count = countEntities(entityIds("attachmentId"));
      label = done
        ? count === 1
          ? `Prepared ${count} attachment upload`
          : `Prepared ${count} attachment uploads`
        : count === 1
          ? `Tried to prepare ${count} attachment upload`
          : `Tried to prepare ${count} attachment uploads`;
      break;
    }
    case "attachment-discard": {
      const count = countEntities(entityIds("attachmentId"));
      label = done
        ? count === 1
          ? `Discarded ${count} pending attachment`
          : `Discarded ${count} pending attachments`
        : count === 1
          ? `Tried to discard ${count} pending attachment`
          : `Tried to discard ${count} pending attachments`;
      break;
    }
    case "watch-pr": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Watching ${count} pull request`
          : `Watching ${count} pull requests`
        : count === 1
          ? `Tried to watch ${count} pull request`
          : `Tried to watch ${count} pull requests`;
      break;
    }
    case "unwatch-pr": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Stopped watching ${count} pull request`
          : `Stopped watching ${count} pull requests`
        : count === 1
          ? `Tried to stop watching ${count} pull request`
          : `Tried to stop watching ${count} pull requests`;
      break;
    }
    case "read-pr-guide": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Read ${count} review guide`
          : `Read ${count} review guides`
        : count === 1
          ? `Tried to read ${count} review guide`
          : `Tried to read ${count} review guides`;
      break;
    }
    case "list-issues": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed issues ${count} time`
          : `Listed issues ${count} times`
        : count === 1
          ? `Tried to list issues ${count} time`
          : `Tried to list issues ${count} times`;
      break;
    }
    case "read-issue": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Read ${count} issue`
          : `Read ${count} issues`
        : count === 1
          ? `Tried to read ${count} issue`
          : `Tried to read ${count} issues`;
      break;
    }
    case "create-issue": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Filed ${count} issue`
          : `Filed ${count} issues`
        : count === 1
          ? `Tried to file ${count} issue`
          : `Tried to file ${count} issues`;
      break;
    }
    case "comment-issue": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Commented on ${count} issue`
          : `Commented on ${count} issues`
        : count === 1
          ? `Tried to comment on ${count} issue`
          : `Tried to comment on ${count} issues`;
      break;
    }
    case "set-issue-state": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Changed the state of ${count} issue`
          : `Changed the state of ${count} issues`
        : count === 1
          ? `Tried to change the state of ${count} issue`
          : `Tried to change the state of ${count} issues`;
      break;
    }
    case "link-issue": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Linked ${count} issue`
          : `Linked ${count} issues`
        : count === 1
          ? `Tried to link ${count} issue`
          : `Tried to link ${count} issues`;
      break;
    }
    case "unlink-issue": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Unlinked ${count} issue`
          : `Unlinked ${count} issues`
        : count === 1
          ? `Tried to unlink ${count} issue`
          : `Tried to unlink ${count} issues`;
      break;
    }
    case "list-thread-issues": {
      const count = selected.length;
      if (count === 1) {
        label = done ? "Checked linked issues" : "Tried to check linked issues";
      } else {
        label = done
          ? count === 1
            ? `Checked linked issues ${count} time`
            : `Checked linked issues ${count} times`
          : count === 1
            ? `Tried to check linked issues ${count} time`
            : `Tried to check linked issues ${count} times`;
      }
      break;
    }
    case "html-preview": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Previewed ${count} HTML page`
          : `Previewed ${count} HTML pages`
        : count === 1
          ? `Tried to preview ${count} HTML page`
          : `Tried to preview ${count} HTML pages`;
      break;
    }
    case "html-render": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Rendered ${count} HTML page`
          : `Rendered ${count} HTML pages`
        : count === 1
          ? `Tried to render ${count} HTML page`
          : `Tried to render ${count} HTML pages`;
      break;
    }
    case "send-to-user": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Sent ${count} message`
          : `Sent ${count} messages`
        : count === 1
          ? `Tried to send ${count} message`
          : `Tried to send ${count} messages`;
      break;
    }
    case "thread-list": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed threads ${count} time`
          : `Listed threads ${count} times`
        : count === 1
          ? `Tried to list threads ${count} time`
          : `Tried to list threads ${count} times`;
      break;
    }
    case "task-status": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked task status ${count} time`
          : `Checked task status ${count} times`
        : count === 1
          ? `Tried to check task status ${count} time`
          : `Tried to check task status ${count} times`;
      break;
    }
    case "background-wait": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Updated background waits ${count} time`
          : `Updated background waits ${count} times`
        : count === 1
          ? `Tried to update background waits ${count} time`
          : `Tried to update background waits ${count} times`;
      break;
    }
    case "schedule-list": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed scheduled tasks ${count} time`
          : `Listed scheduled tasks ${count} times`
        : count === 1
          ? `Tried to list scheduled tasks ${count} time`
          : `Tried to list scheduled tasks ${count} times`;
      break;
    }
    case "thread-configuration": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked thread configuration ${count} time`
          : `Checked thread configuration ${count} times`
        : count === 1
          ? `Tried to check thread configuration ${count} time`
          : `Tried to check thread configuration ${count} times`;
      break;
    }
    case "thread-configure": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Set thread model ${count} time`
          : `Set thread model ${count} times`
        : count === 1
          ? `Tried to set thread model ${count} time`
          : `Tried to set thread model ${count} times`;
      break;
    }
    case "thread-search": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Searched threads ${count} time`
          : `Searched threads ${count} times`
        : count === 1
          ? `Tried to search threads ${count} time`
          : `Tried to search threads ${count} times`;
      break;
    }
    case "thread-transfers": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked thread transfers ${count} time`
          : `Checked thread transfers ${count} times`
        : count === 1
          ? `Tried to check thread transfers ${count} time`
          : `Tried to check thread transfers ${count} times`;
      break;
    }
    case "thread-organize": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Organized threads ${count} time`
          : `Organized threads ${count} times`
        : count === 1
          ? `Tried to organize threads ${count} time`
          : `Tried to organize threads ${count} times`;
      break;
    }
    case "queue-list": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed queued messages ${count} time`
          : `Listed queued messages ${count} times`
        : count === 1
          ? `Tried to list queued messages ${count} time`
          : `Tried to list queued messages ${count} times`;
      break;
    }
    case "question-list": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed pending questions ${count} time`
          : `Listed pending questions ${count} times`
        : count === 1
          ? `Tried to list pending questions ${count} time`
          : `Tried to list pending questions ${count} times`;
      break;
    }
    case "worktree-list": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed workspace branches ${count} time`
          : `Listed workspace branches ${count} times`
        : count === 1
          ? `Tried to list workspace branches ${count} time`
          : `Tried to list workspace branches ${count} times`;
      break;
    }
    case "worktree-status": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked worktree status ${count} time`
          : `Checked worktree status ${count} times`
        : count === 1
          ? `Tried to check worktree status ${count} time`
          : `Tried to check worktree status ${count} times`;
      break;
    }
    case "project-list": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed projects ${count} time`
          : `Listed projects ${count} times`
        : count === 1
          ? `Tried to list projects ${count} time`
          : `Tried to list projects ${count} times`;
      break;
    }
    case "environment-read": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked environment preferences ${count} time`
          : `Checked environment preferences ${count} times`
        : count === 1
          ? `Tried to check environment preferences ${count} time`
          : `Tried to check environment preferences ${count} times`;
      break;
    }
    case "environment-update": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Updated environment preferences ${count} time`
          : `Updated environment preferences ${count} times`
        : count === 1
          ? `Tried to update environment preferences ${count} time`
          : `Tried to update environment preferences ${count} times`;
      break;
    }
    case "theme-read": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked themes ${count} time`
          : `Checked themes ${count} times`
        : count === 1
          ? `Tried to check themes ${count} time`
          : `Tried to check themes ${count} times`;
      break;
    }
    case "theme-set": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Set the theme ${count} time`
          : `Set the theme ${count} times`
        : count === 1
          ? `Tried to set the theme ${count} time`
          : `Tried to set the theme ${count} times`;
      break;
    }
    case "environment-links": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed linked environments ${count} time`
          : `Listed linked environments ${count} times`
        : count === 1
          ? `Tried to list linked environments ${count} time`
          : `Tried to list linked environments ${count} times`;
      break;
    }
    case "browser": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Used browser ${count} time`
          : `Used browser ${count} times`
        : count === 1
          ? `Tried to use browser ${count} time`
          : `Tried to use browser ${count} times`;
      break;
    }
    case "device": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Used device controls ${count} time`
          : `Used device controls ${count} times`
        : count === 1
          ? `Tried to use device controls ${count} time`
          : `Tried to use device controls ${count} times`;
      break;
    }
    case "capabilities": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Checked orchestration capabilities ${count} time`
          : `Checked orchestration capabilities ${count} times`
        : count === 1
          ? `Tried to check orchestration capabilities ${count} time`
          : `Tried to check orchestration capabilities ${count} times`;
      break;
    }
    case "thread-read": {
      if (threadIds.every((value) => value !== undefined)) {
        const count = new Set(threadIds).size;
        label = done
          ? count === 1
            ? `Read ${count} thread`
            : `Read ${count} threads`
          : count === 1
            ? `Tried to read ${count} thread`
            : `Tried to read ${count} threads`;
      } else {
        const count = selected.length;
        label = done
          ? count === 1
            ? `Read threads ${count} time`
            : `Read threads ${count} times`
          : count === 1
            ? `Tried to read threads ${count} time`
            : `Tried to read threads ${count} times`;
      }
      break;
    }
    case "thread-wait": {
      if (threadIds.every((value) => value !== undefined)) {
        const count = new Set(threadIds).size;
        label = done
          ? count === 1
            ? `Waited on ${count} thread`
            : `Waited on ${count} threads`
          : count === 1
            ? `Tried to wait on ${count} thread`
            : `Tried to wait on ${count} threads`;
      } else {
        const count = selected.length;
        label = done
          ? count === 1
            ? `Waited on threads ${count} time`
            : `Waited on threads ${count} times`
          : count === 1
            ? `Tried to wait on threads ${count} time`
            : `Tried to wait on threads ${count} times`;
      }
      break;
    }
    case "thread-send": {
      const messages = countEntities(selected.map((call) => id(call.output?.messageId)));
      const threads = new Set(threadIds).size;
      if (!threadIds.every((value) => value !== undefined)) {
        const count = messages;
        label = done
          ? count === 1
            ? `Sent ${count} message`
            : `Sent ${count} messages`
          : count === 1
            ? `Tried to send ${count} message`
            : `Tried to send ${count} messages`;
      } else if (messages === threads && messages > 1) {
        label = done
          ? threads === 1
            ? `Sent messages to ${threads} thread`
            : `Sent messages to ${threads} threads`
          : threads === 1
            ? `Tried to send messages to ${threads} thread`
            : `Tried to send messages to ${threads} threads`;
      } else {
        label = done
          ? messages === 1
            ? `Sent ${messages} message to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
            : `Sent ${messages} messages to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
          : messages === 1
            ? `Tried to send ${messages} message to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
            : `Tried to send ${messages} messages to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`;
      }
      break;
    }
    case "thread-create": {
      const createdIds: string[] = [];
      const resultsKnown =
        completed.length > 0 &&
        completed.every((call) => {
          const threads = Array.isArray(call.output?.threads) ? call.output.threads : [call.output];
          return threads.every((thread) => {
            const record = asRecord(thread);
            if (record?.status === "rolled_back") return true;
            const threadId = id(record?.threadId);
            if (!threadId) return false;
            createdIds.push(threadId);
            return true;
          });
        });
      if (resultsKnown) {
        const count = new Set(createdIds).size;
        label = count === 1 ? `Created ${count} thread` : `Created ${count} threads`;
      } else {
        const count = selected.length;
        label =
          count === 1
            ? `Requested thread creation ${count} time`
            : `Requested thread creation ${count} times`;
      }
      break;
    }
    case "attachment-send": {
      const messages = new Map<string, (typeof selected)[number]>();
      selected.forEach((call, index) =>
        messages.set(id(call.output?.messageId) ?? `call-${index}`, call),
      );
      const attachments = [...messages.values()].reduce(
        (count, call) =>
          count + (Array.isArray(call.input?.attachments) ? call.input.attachments.length : 0),
        0,
      );
      const countsKnown = [...messages.values()].every(
        (call) => Array.isArray(call.input?.attachments) && call.input.attachments.length > 0,
      );
      const threads = new Set(threadIds).size;
      const count = selected.length;
      if (threadIds.every((value) => value !== undefined)) {
        label = countsKnown
          ? done
            ? attachments === 1
              ? `Sent ${attachments} attachment to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
              : `Sent ${attachments} attachments to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
            : attachments === 1
              ? `Tried to send ${attachments} attachment to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
              : `Tried to send ${attachments} attachments to ${threads === 1 ? `${threads} thread` : `${threads} threads`}`
          : done
            ? count === 1
              ? `Sent attachments to ${threads === 1 ? `${threads} thread` : `${threads} threads`} ${count} time`
              : `Sent attachments to ${threads === 1 ? `${threads} thread` : `${threads} threads`} ${count} times`
            : count === 1
              ? `Tried to send attachments to ${threads === 1 ? `${threads} thread` : `${threads} threads`} ${count} time`
              : `Tried to send attachments to ${threads === 1 ? `${threads} thread` : `${threads} threads`} ${count} times`;
      } else {
        label = countsKnown
          ? done
            ? attachments === 1
              ? `Sent ${attachments} attachment`
              : `Sent ${attachments} attachments`
            : attachments === 1
              ? `Tried to send ${attachments} attachment`
              : `Tried to send ${attachments} attachments`
          : done
            ? count === 1
              ? `Sent attachments ${count} time`
              : `Sent attachments ${count} times`
            : count === 1
              ? `Tried to send attachments ${count} time`
              : `Tried to send attachments ${count} times`;
      }
      break;
    }
    case "link-pr": {
      const count = pullRequestCount(selected, "linkedCount");
      if (count === null) {
        label = done ? "Linked pull requests" : "Tried to link pull requests";
      } else {
        label = done
          ? count === 1
            ? `Linked ${count} pull request`
            : `Linked ${count} pull requests`
          : count === 1
            ? `Tried to link ${count} pull request`
            : `Tried to link ${count} pull requests`;
      }
      break;
    }
    case "unlink-pr": {
      const count = pullRequestCount(selected, "unlinkedCount");
      if (count === null) {
        label = done ? "Unlinked pull requests" : "Tried to unlink pull requests";
      } else {
        label = done
          ? count === 1
            ? `Unlinked ${count} pull request`
            : `Unlinked ${count} pull requests`
          : count === 1
            ? `Tried to unlink ${count} pull request`
            : `Tried to unlink ${count} pull requests`;
      }
      break;
    }
    case "list-prs": {
      const count = selected.length;
      if (count === 1) {
        label = done ? "Checked linked pull requests" : "Tried to check linked pull requests";
      } else {
        label = done
          ? count === 1
            ? `Checked linked pull requests ${count} time`
            : `Checked linked pull requests ${count} times`
          : count === 1
            ? `Tried to check linked pull requests ${count} time`
            : `Tried to check linked pull requests ${count} times`;
      }
      break;
    }
    case "write-pr-guides": {
      // One call writes many guides, and reports a refusal per guide rather than failing.
      const outcomes = selected.flatMap((call) =>
        Array.isArray(call.output?.guides)
          ? call.output.guides.map((guide) => asRecord(guide)?.outcome)
          : [],
      );
      const started = outcomes.filter((outcome) => outcome !== "failed").length;
      const failed = outcomes.length - started;
      failedCount += failed;
      if (outcomes.length === 0) {
        const count = selected.length;
        label =
          count === 1
            ? done
              ? "Started writing review guides"
              : "Tried to start writing review guides"
            : done
              ? count === 1
                ? `Started writing review guides ${count} time`
                : `Started writing review guides ${count} times`
              : count === 1
                ? `Tried to start writing review guides ${count} time`
                : `Tried to start writing review guides ${count} times`;
      } else if (started === 0) {
        label =
          failed === 1
            ? `Could not start ${failed} review guide`
            : `Could not start ${failed} review guides`;
      } else if (failed > 0) {
        label = done
          ? started === 1
            ? `Started ${started} review guide, ${failed} failed`
            : `Started ${started} review guides, ${failed} failed`
          : started === 1
            ? `Tried to start ${started} review guide, ${failed} failed`
            : `Tried to start ${started} review guides, ${failed} failed`;
      } else {
        label = done
          ? started === 1
            ? `Started ${started} review guide`
            : `Started ${started} review guides`
          : started === 1
            ? `Tried to start ${started} review guide`
            : `Tried to start ${started} review guides`;
      }
      break;
    }
    case "read-pr": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Read ${count} pull request`
          : `Read ${count} pull requests`
        : count === 1
          ? `Tried to read ${count} pull request`
          : `Tried to read ${count} pull requests`;
      break;
    }
    case "list-repo-prs": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Listed pull requests ${count} time`
          : `Listed pull requests ${count} times`
        : count === 1
          ? `Tried to list pull requests ${count} time`
          : `Tried to list pull requests ${count} times`;
      break;
    }
    case "create-pr": {
      // An open PR for the branch is returned rather than duplicated.
      const existing = selected.filter((call) => call.output?.created === false).length;
      const opened = selected.length - existing;
      label = !done
        ? selected.length === 1
          ? `Tried to open ${selected.length} pull request`
          : `Tried to open ${selected.length} pull requests`
        : opened === 0
          ? existing === 1
            ? `Found ${existing} open pull request`
            : `Found ${existing} open pull requests`
          : existing === 0
            ? opened === 1
              ? `Opened ${opened} pull request`
              : `Opened ${opened} pull requests`
            : opened === 1
              ? `Opened ${opened} pull request, found ${existing} open`
              : `Opened ${opened} pull requests, found ${existing} open`;
      break;
    }
    case "update-pr": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Updated ${count} pull request`
          : `Updated ${count} pull requests`
        : count === 1
          ? `Tried to update ${count} pull request`
          : `Tried to update ${count} pull requests`;
      break;
    }
    case "respond-pr": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Responded on pull requests ${count} time`
          : `Responded on pull requests ${count} times`
        : count === 1
          ? `Tried to respond on pull requests ${count} time`
          : `Tried to respond on pull requests ${count} times`;
      break;
    }
    case "merge-pr": {
      // Auto-merge and merge queues leave the PR open until it lands.
      const queued = selected.filter((call) =>
        call.output?.state === undefined
          ? call.input?.auto === true
          : call.output.state !== "merged",
      ).length;
      const merged = selected.length - queued;
      label = !done
        ? selected.length === 1
          ? `Tried to merge ${selected.length} pull request`
          : `Tried to merge ${selected.length} pull requests`
        : merged === 0
          ? queued === 1
            ? `Queued ${queued} pull request to merge`
            : `Queued ${queued} pull requests to merge`
          : queued === 0
            ? merged === 1
              ? `Merged ${merged} pull request`
              : `Merged ${merged} pull requests`
            : merged === 1
              ? `Merged ${merged} pull request, queued ${queued}`
              : `Merged ${merged} pull requests, queued ${queued}`;
      break;
    }
    case "ci-logs": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Read CI logs ${count} time`
          : `Read CI logs ${count} times`
        : count === 1
          ? `Tried to read CI logs ${count} time`
          : `Tried to read CI logs ${count} times`;
      break;
    }
    case "ci-rerun": {
      // A host can refuse a check it cannot re-run, such as one outside its CI.
      const outcomes = selected.flatMap((call) =>
        Array.isArray(call.output?.checks)
          ? call.output.checks.map((check) => asRecord(check)?.rerun === true)
          : [],
      );
      const rerun = outcomes.filter(Boolean).length;
      const refused = outcomes.length - rerun;
      failedCount += refused;
      if (!done) {
        label =
          selected.length === 1
            ? `Tried to re-run CI ${selected.length} time`
            : `Tried to re-run CI ${selected.length} times`;
      } else if (outcomes.length === 0) {
        // An empty list means no check had failed, so nothing was asked of the host.
        label = selected.some((call) => Array.isArray(call.output?.checks))
          ? "Found no failed checks to re-run"
          : selected.length === 1
            ? `Re-ran CI ${selected.length} time`
            : `Re-ran CI ${selected.length} times`;
      } else if (rerun === 0) {
        label =
          refused === 1
            ? `Could not re-run ${refused} check`
            : `Could not re-run ${refused} checks`;
      } else if (refused === 0) {
        label = rerun === 1 ? `Re-ran ${rerun} check` : `Re-ran ${rerun} checks`;
      } else {
        label =
          rerun === 1
            ? `Re-ran ${rerun} check, ${refused} refused`
            : `Re-ran ${rerun} checks, ${refused} refused`;
      }
      break;
    }
    case "review-pr": {
      const count = selected.length;
      label = done
        ? count === 1
          ? `Reviewed ${count} pull request`
          : `Reviewed ${count} pull requests`
        : count === 1
          ? `Tried to review ${count} pull request`
          : `Tried to review ${count} pull requests`;
      break;
    }
  }
  return { label, failedCount };
}
