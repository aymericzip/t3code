/**
 * Whole sentences for each T3 MCP tool row, keyed by the tool's labels from
 * `@t3tools/shared/t3McpToolPresentation`.
 */
export interface T3ToolSentence {
  readonly detail: (vars: { readonly status: string | number }) => string;
  readonly changeRequest?: (vars: {
    readonly status: string | number;
    readonly changeRequest: string | number;
    readonly number: string | number;
  }) => string;
}

export function t3ToolSentence(labels: ReadonlyArray<string>): T3ToolSentence | undefined {
  return T3_TOOL_SENTENCES.get(labels.join("\n"));
}

const T3_TOOL_SENTENCES: ReadonlyMap<string, T3ToolSentence> = new Map<string, T3ToolSentence>([
  [
    "Link\nLinking\nLinked\na pull request",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Linking a pull request"
          : vars.status === "completed"
            ? "Linked a pull request"
            : vars.status === "failed"
              ? "Failed to link a pull request"
              : vars.status === "declined"
                ? "Declined to link a pull request"
                : vars.status === "stopped"
                  ? "Stopped linking a pull request"
                  : "Linking a pull request",
      changeRequest: (vars: {
        readonly status: string | number;
        readonly changeRequest: string | number;
        readonly number: string | number;
      }) =>
        vars.status === "inProgress"
          ? `Linking ${vars.changeRequest} #${vars.number}`
          : vars.status === "completed"
            ? `Linked ${vars.changeRequest} #${vars.number}`
            : vars.status === "failed"
              ? `Failed to link ${vars.changeRequest} #${vars.number}`
              : vars.status === "declined"
                ? `Declined to link ${vars.changeRequest} #${vars.number}`
                : vars.status === "stopped"
                  ? `Stopped linking ${vars.changeRequest} #${vars.number}`
                  : `Linking ${vars.changeRequest} #${vars.number}`,
    },
  ],
  [
    "Link\nLinking\nLinked\npull requests",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Linking pull requests"
          : vars.status === "completed"
            ? "Linked pull requests"
            : vars.status === "failed"
              ? "Failed to link pull requests"
              : vars.status === "declined"
                ? "Declined to link pull requests"
                : vars.status === "stopped"
                  ? "Stopped linking pull requests"
                  : "Linking pull requests",
      changeRequest: (vars: {
        readonly status: string | number;
        readonly changeRequest: string | number;
        readonly number: string | number;
      }) =>
        vars.status === "inProgress"
          ? `Linking ${vars.changeRequest} #${vars.number}`
          : vars.status === "completed"
            ? `Linked ${vars.changeRequest} #${vars.number}`
            : vars.status === "failed"
              ? `Failed to link ${vars.changeRequest} #${vars.number}`
              : vars.status === "declined"
                ? `Declined to link ${vars.changeRequest} #${vars.number}`
                : vars.status === "stopped"
                  ? `Stopped linking ${vars.changeRequest} #${vars.number}`
                  : `Linking ${vars.changeRequest} #${vars.number}`,
    },
  ],
  [
    "Unlink\nUnlinking\nUnlinked\na pull request",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Unlinking a pull request"
          : vars.status === "completed"
            ? "Unlinked a pull request"
            : vars.status === "failed"
              ? "Failed to unlink a pull request"
              : vars.status === "declined"
                ? "Declined to unlink a pull request"
                : vars.status === "stopped"
                  ? "Stopped unlinking a pull request"
                  : "Unlinking a pull request",
      changeRequest: (vars: {
        readonly status: string | number;
        readonly changeRequest: string | number;
        readonly number: string | number;
      }) =>
        vars.status === "inProgress"
          ? `Unlinking ${vars.changeRequest} #${vars.number}`
          : vars.status === "completed"
            ? `Unlinked ${vars.changeRequest} #${vars.number}`
            : vars.status === "failed"
              ? `Failed to unlink ${vars.changeRequest} #${vars.number}`
              : vars.status === "declined"
                ? `Declined to unlink ${vars.changeRequest} #${vars.number}`
                : vars.status === "stopped"
                  ? `Stopped unlinking ${vars.changeRequest} #${vars.number}`
                  : `Unlinking ${vars.changeRequest} #${vars.number}`,
    },
  ],
  [
    "Unlink\nUnlinking\nUnlinked\npull requests by state",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Unlinking pull requests by state"
          : vars.status === "completed"
            ? "Unlinked pull requests by state"
            : vars.status === "failed"
              ? "Failed to unlink pull requests by state"
              : vars.status === "declined"
                ? "Declined to unlink pull requests by state"
                : vars.status === "stopped"
                  ? "Stopped unlinking pull requests by state"
                  : "Unlinking pull requests by state",
      changeRequest: (vars: {
        readonly status: string | number;
        readonly changeRequest: string | number;
        readonly number: string | number;
      }) =>
        vars.status === "inProgress"
          ? `Unlinking ${vars.changeRequest} #${vars.number}`
          : vars.status === "completed"
            ? `Unlinked ${vars.changeRequest} #${vars.number}`
            : vars.status === "failed"
              ? `Failed to unlink ${vars.changeRequest} #${vars.number}`
              : vars.status === "declined"
                ? `Declined to unlink ${vars.changeRequest} #${vars.number}`
                : vars.status === "stopped"
                  ? `Stopped unlinking ${vars.changeRequest} #${vars.number}`
                  : `Unlinking ${vars.changeRequest} #${vars.number}`,
    },
  ],
  [
    "Check\nChecking\nChecked\nlinked pull requests",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Checking linked pull requests"
          : vars.status === "completed"
            ? "Checked linked pull requests"
            : vars.status === "failed"
              ? "Failed to check linked pull requests"
              : vars.status === "declined"
                ? "Declined to check linked pull requests"
                : vars.status === "stopped"
                  ? "Stopped checking linked pull requests"
                  : "Checking linked pull requests",
    },
  ],
  [
    "Watch\nWatching\nWatching\na pull request",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Watching a pull request"
          : vars.status === "completed"
            ? "Watching a pull request"
            : vars.status === "failed"
              ? "Failed to watch a pull request"
              : vars.status === "declined"
                ? "Declined to watch a pull request"
                : vars.status === "stopped"
                  ? "Stopped watching a pull request"
                  : "Watching a pull request",
      changeRequest: (vars: {
        readonly status: string | number;
        readonly changeRequest: string | number;
        readonly number: string | number;
      }) =>
        vars.status === "inProgress"
          ? `Watching ${vars.changeRequest} #${vars.number}`
          : vars.status === "completed"
            ? `Watching ${vars.changeRequest} #${vars.number}`
            : vars.status === "failed"
              ? `Failed to watch ${vars.changeRequest} #${vars.number}`
              : vars.status === "declined"
                ? `Declined to watch ${vars.changeRequest} #${vars.number}`
                : vars.status === "stopped"
                  ? `Stopped watching ${vars.changeRequest} #${vars.number}`
                  : `Watching ${vars.changeRequest} #${vars.number}`,
    },
  ],
  [
    "Stop watching\nUnwatching\nStopped watching\na pull request",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Unwatching a pull request"
          : vars.status === "completed"
            ? "Stopped watching a pull request"
            : vars.status === "failed"
              ? "Failed to stop watching a pull request"
              : vars.status === "declined"
                ? "Declined to stop watching a pull request"
                : vars.status === "stopped"
                  ? "Stopped unwatching a pull request"
                  : "Unwatching a pull request",
      changeRequest: (vars: {
        readonly status: string | number;
        readonly changeRequest: string | number;
        readonly number: string | number;
      }) =>
        vars.status === "inProgress"
          ? `Unwatching ${vars.changeRequest} #${vars.number}`
          : vars.status === "completed"
            ? `Stopped watching ${vars.changeRequest} #${vars.number}`
            : vars.status === "failed"
              ? `Failed to stop watching ${vars.changeRequest} #${vars.number}`
              : vars.status === "declined"
                ? `Declined to stop watching ${vars.changeRequest} #${vars.number}`
                : vars.status === "stopped"
                  ? `Stopped unwatching ${vars.changeRequest} #${vars.number}`
                  : `Unwatching ${vars.changeRequest} #${vars.number}`,
    },
  ],
  [
    "Write\nWriting\nStarted writing\nreview guides",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Writing review guides"
          : vars.status === "completed"
            ? "Started writing review guides"
            : vars.status === "failed"
              ? "Failed to write review guides"
              : vars.status === "declined"
                ? "Declined to write review guides"
                : vars.status === "stopped"
                  ? "Stopped writing review guides"
                  : "Writing review guides",
    },
  ],
  [
    "Read\nReading\nRead\na review guide",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading a review guide"
          : vars.status === "completed"
            ? "Read a review guide"
            : vars.status === "failed"
              ? "Failed to read a review guide"
              : vars.status === "declined"
                ? "Declined to read a review guide"
                : vars.status === "stopped"
                  ? "Stopped reading a review guide"
                  : "Reading a review guide",
    },
  ],
  [
    "List\nListing\nListed\nissues",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing issues"
          : vars.status === "completed"
            ? "Listed issues"
            : vars.status === "failed"
              ? "Failed to list issues"
              : vars.status === "declined"
                ? "Declined to list issues"
                : vars.status === "stopped"
                  ? "Stopped listing issues"
                  : "Listing issues",
    },
  ],
  [
    "Read\nReading\nRead\nan issue",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading an issue"
          : vars.status === "completed"
            ? "Read an issue"
            : vars.status === "failed"
              ? "Failed to read an issue"
              : vars.status === "declined"
                ? "Declined to read an issue"
                : vars.status === "stopped"
                  ? "Stopped reading an issue"
                  : "Reading an issue",
    },
  ],
  [
    "File\nFiling\nFiled\nan issue",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Filing an issue"
          : vars.status === "completed"
            ? "Filed an issue"
            : vars.status === "failed"
              ? "Failed to file an issue"
              : vars.status === "declined"
                ? "Declined to file an issue"
                : vars.status === "stopped"
                  ? "Stopped filing an issue"
                  : "Filing an issue",
    },
  ],
  [
    "Comment on\nCommenting on\nCommented on\nan issue",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Commenting on an issue"
          : vars.status === "completed"
            ? "Commented on an issue"
            : vars.status === "failed"
              ? "Failed to comment on an issue"
              : vars.status === "declined"
                ? "Declined to comment on an issue"
                : vars.status === "stopped"
                  ? "Stopped commenting on an issue"
                  : "Commenting on an issue",
    },
  ],
  [
    "Change\nChanging\nChanged\nan issue's state",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Changing an issue's state"
          : vars.status === "completed"
            ? "Changed an issue's state"
            : vars.status === "failed"
              ? "Failed to change an issue's state"
              : vars.status === "declined"
                ? "Declined to change an issue's state"
                : vars.status === "stopped"
                  ? "Stopped changing an issue's state"
                  : "Changing an issue's state",
    },
  ],
  [
    "Link\nLinking\nLinked\nan issue",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Linking an issue"
          : vars.status === "completed"
            ? "Linked an issue"
            : vars.status === "failed"
              ? "Failed to link an issue"
              : vars.status === "declined"
                ? "Declined to link an issue"
                : vars.status === "stopped"
                  ? "Stopped linking an issue"
                  : "Linking an issue",
    },
  ],
  [
    "Unlink\nUnlinking\nUnlinked\nan issue",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Unlinking an issue"
          : vars.status === "completed"
            ? "Unlinked an issue"
            : vars.status === "failed"
              ? "Failed to unlink an issue"
              : vars.status === "declined"
                ? "Declined to unlink an issue"
                : vars.status === "stopped"
                  ? "Stopped unlinking an issue"
                  : "Unlinking an issue",
    },
  ],
  [
    "Check\nChecking\nChecked\nlinked issues",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Checking linked issues"
          : vars.status === "completed"
            ? "Checked linked issues"
            : vars.status === "failed"
              ? "Failed to check linked issues"
              : vars.status === "declined"
                ? "Declined to check linked issues"
                : vars.status === "stopped"
                  ? "Stopped checking linked issues"
                  : "Checking linked issues",
    },
  ],
  [
    "Get\nGetting\nGot\norchestration capabilities",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Getting orchestration capabilities"
          : vars.status === "completed"
            ? "Got orchestration capabilities"
            : vars.status === "failed"
              ? "Failed to get orchestration capabilities"
              : vars.status === "declined"
                ? "Declined to get orchestration capabilities"
                : vars.status === "stopped"
                  ? "Stopped getting orchestration capabilities"
                  : "Getting orchestration capabilities",
    },
  ],
  [
    "Delegate\nDelegating\nDelegated\na child task",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Delegating a child task"
          : vars.status === "completed"
            ? "Delegated a child task"
            : vars.status === "failed"
              ? "Failed to delegate a child task"
              : vars.status === "declined"
                ? "Declined to delegate a child task"
                : vars.status === "stopped"
                  ? "Stopped delegating a child task"
                  : "Delegating a child task",
    },
  ],
  [
    "Get\nGetting\nGot\ndelegated task status",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Getting delegated task status"
          : vars.status === "completed"
            ? "Got delegated task status"
            : vars.status === "failed"
              ? "Failed to get delegated task status"
              : vars.status === "declined"
                ? "Declined to get delegated task status"
                : vars.status === "stopped"
                  ? "Stopped getting delegated task status"
                  : "Getting delegated task status",
    },
  ],
  [
    "Cancel\nCanceling\nRequested cancellation of\na delegated task",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Canceling a delegated task"
          : vars.status === "completed"
            ? "Requested cancellation of a delegated task"
            : vars.status === "failed"
              ? "Failed to cancel a delegated task"
              : vars.status === "declined"
                ? "Declined to cancel a delegated task"
                : vars.status === "stopped"
                  ? "Stopped canceling a delegated task"
                  : "Canceling a delegated task",
    },
  ],
  [
    "Schedule\nScheduling\nScheduled\na task",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Scheduling a task"
          : vars.status === "completed"
            ? "Scheduled a task"
            : vars.status === "failed"
              ? "Failed to schedule a task"
              : vars.status === "declined"
                ? "Declined to schedule a task"
                : vars.status === "stopped"
                  ? "Stopped scheduling a task"
                  : "Scheduling a task",
    },
  ],
  [
    "List\nListing\nListed\nscheduled tasks",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing scheduled tasks"
          : vars.status === "completed"
            ? "Listed scheduled tasks"
            : vars.status === "failed"
              ? "Failed to list scheduled tasks"
              : vars.status === "declined"
                ? "Declined to list scheduled tasks"
                : vars.status === "stopped"
                  ? "Stopped listing scheduled tasks"
                  : "Listing scheduled tasks",
    },
  ],
  [
    "Update\nUpdating\nUpdated\na scheduled task",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Updating a scheduled task"
          : vars.status === "completed"
            ? "Updated a scheduled task"
            : vars.status === "failed"
              ? "Failed to update a scheduled task"
              : vars.status === "declined"
                ? "Declined to update a scheduled task"
                : vars.status === "stopped"
                  ? "Stopped updating a scheduled task"
                  : "Updating a scheduled task",
    },
  ],
  [
    "Delete\nDeleting\nRequested deletion of\na scheduled task",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Deleting a scheduled task"
          : vars.status === "completed"
            ? "Requested deletion of a scheduled task"
            : vars.status === "failed"
              ? "Failed to delete a scheduled task"
              : vars.status === "declined"
                ? "Declined to delete a scheduled task"
                : vars.status === "stopped"
                  ? "Stopped deleting a scheduled task"
                  : "Deleting a scheduled task",
    },
  ],
  [
    "Ask for\nAsking for\nAsked for\na secret",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Asking for a secret"
          : vars.status === "completed"
            ? "Asked for a secret"
            : vars.status === "failed"
              ? "Failed to ask for a secret"
              : vars.status === "declined"
                ? "Declined to ask for a secret"
                : vars.status === "stopped"
                  ? "Stopped asking for a secret"
                  : "Asking for a secret",
    },
  ],
  [
    "Create\nCreating\nCreated\nT3 threads",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Creating T3 threads"
          : vars.status === "completed"
            ? "Created T3 threads"
            : vars.status === "failed"
              ? "Failed to create T3 threads"
              : vars.status === "declined"
                ? "Declined to create T3 threads"
                : vars.status === "stopped"
                  ? "Stopped creating T3 threads"
                  : "Creating T3 threads",
    },
  ],
  [
    "Start\nStarting\nStarted\na T3 thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Starting a T3 thread"
          : vars.status === "completed"
            ? "Started a T3 thread"
            : vars.status === "failed"
              ? "Failed to start a T3 thread"
              : vars.status === "declined"
                ? "Declined to start a T3 thread"
                : vars.status === "stopped"
                  ? "Stopped starting a T3 thread"
                  : "Starting a T3 thread",
    },
  ],
  [
    "List\nListing\nListed\nT3 threads",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing T3 threads"
          : vars.status === "completed"
            ? "Listed T3 threads"
            : vars.status === "failed"
              ? "Failed to list T3 threads"
              : vars.status === "declined"
                ? "Declined to list T3 threads"
                : vars.status === "stopped"
                  ? "Stopped listing T3 threads"
                  : "Listing T3 threads",
    },
  ],
  [
    "Read\nReading\nRead\na T3 thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading a T3 thread"
          : vars.status === "completed"
            ? "Read a T3 thread"
            : vars.status === "failed"
              ? "Failed to read a T3 thread"
              : vars.status === "declined"
                ? "Declined to read a T3 thread"
                : vars.status === "stopped"
                  ? "Stopped reading a T3 thread"
                  : "Reading a T3 thread",
    },
  ],
  [
    "Send\nSending\nSent\nto a T3 thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Sending to a T3 thread"
          : vars.status === "completed"
            ? "Sent to a T3 thread"
            : vars.status === "failed"
              ? "Failed to send to a T3 thread"
              : vars.status === "declined"
                ? "Declined to send to a T3 thread"
                : vars.status === "stopped"
                  ? "Stopped sending to a T3 thread"
                  : "Sending to a T3 thread",
    },
  ],
  [
    "Wait\nWaiting\nWaited\nfor a T3 thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Waiting for a T3 thread"
          : vars.status === "completed"
            ? "Waited for a T3 thread"
            : vars.status === "failed"
              ? "Failed to wait for a T3 thread"
              : vars.status === "declined"
                ? "Declined to wait for a T3 thread"
                : vars.status === "stopped"
                  ? "Stopped waiting for a T3 thread"
                  : "Waiting for a T3 thread",
    },
  ],
  [
    "Stop\nStopping\nRequested a stop for\na workflow",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Stopping a workflow"
          : vars.status === "completed"
            ? "Requested a stop for a workflow"
            : vars.status === "failed"
              ? "Failed to stop a workflow"
              : vars.status === "declined"
                ? "Declined to stop a workflow"
                : vars.status === "stopped"
                  ? "Stopped stopping a workflow"
                  : "Stopping a workflow",
    },
  ],
  [
    "Update\nUpdating\nUpdated\nbackground waits",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Updating background waits"
          : vars.status === "completed"
            ? "Updated background waits"
            : vars.status === "failed"
              ? "Failed to update background waits"
              : vars.status === "declined"
                ? "Declined to update background waits"
                : vars.status === "stopped"
                  ? "Stopped updating background waits"
                  : "Updating background waits",
    },
  ],
  [
    "Interrupt\nInterrupting\nRequested an interrupt of\na T3 thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Interrupting a T3 thread"
          : vars.status === "completed"
            ? "Requested an interrupt of a T3 thread"
            : vars.status === "failed"
              ? "Failed to interrupt a T3 thread"
              : vars.status === "declined"
                ? "Declined to interrupt a T3 thread"
                : vars.status === "stopped"
                  ? "Stopped interrupting a T3 thread"
                  : "Interrupting a T3 thread",
    },
  ],
  [
    "Hand off\nHanding off\nHanded off\nthread to a git worktree",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Handing off thread to a git worktree"
          : vars.status === "completed"
            ? "Handed off thread to a git worktree"
            : vars.status === "failed"
              ? "Failed to hand off thread to a git worktree"
              : vars.status === "declined"
                ? "Declined to hand off thread to a git worktree"
                : vars.status === "stopped"
                  ? "Stopped handing off thread to a git worktree"
                  : "Handing off thread to a git worktree",
    },
  ],
  [
    "Get\nGetting\nGot\nthread worktree status",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Getting thread worktree status"
          : vars.status === "completed"
            ? "Got thread worktree status"
            : vars.status === "failed"
              ? "Failed to get thread worktree status"
              : vars.status === "declined"
                ? "Declined to get thread worktree status"
                : vars.status === "stopped"
                  ? "Stopped getting thread worktree status"
                  : "Getting thread worktree status",
    },
  ],
  [
    "Get\nGetting\nGot\npreview browser status",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Getting preview browser status"
          : vars.status === "completed"
            ? "Got preview browser status"
            : vars.status === "failed"
              ? "Failed to get preview browser status"
              : vars.status === "declined"
                ? "Declined to get preview browser status"
                : vars.status === "stopped"
                  ? "Stopped getting preview browser status"
                  : "Getting preview browser status",
    },
  ],
  [
    "Open\nOpening\nOpened\na page in the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Opening a page in the preview browser"
          : vars.status === "completed"
            ? "Opened a page in the preview browser"
            : vars.status === "failed"
              ? "Failed to open a page in the preview browser"
              : vars.status === "declined"
                ? "Declined to open a page in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped opening a page in the preview browser"
                  : "Opening a page in the preview browser",
    },
  ],
  [
    "Navigate\nNavigating\nNavigated\nthe preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Navigating the preview browser"
          : vars.status === "completed"
            ? "Navigated the preview browser"
            : vars.status === "failed"
              ? "Failed to navigate the preview browser"
              : vars.status === "declined"
                ? "Declined to navigate the preview browser"
                : vars.status === "stopped"
                  ? "Stopped navigating the preview browser"
                  : "Navigating the preview browser",
    },
  ],
  [
    "Respond\nResponding\nResponded\nto a preview browser dialog",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Responding to a preview browser dialog"
          : vars.status === "completed"
            ? "Responded to a preview browser dialog"
            : vars.status === "failed"
              ? "Failed to respond to a preview browser dialog"
              : vars.status === "declined"
                ? "Declined to respond to a preview browser dialog"
                : vars.status === "stopped"
                  ? "Stopped responding to a preview browser dialog"
                  : "Responding to a preview browser dialog",
    },
  ],
  [
    "Take a snapshot of\nTaking a snapshot of\nTook a snapshot of\nthe preview page",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Taking a snapshot of the preview page"
          : vars.status === "completed"
            ? "Took a snapshot of the preview page"
            : vars.status === "failed"
              ? "Failed to take a snapshot of the preview page"
              : vars.status === "declined"
                ? "Declined to take a snapshot of the preview page"
                : vars.status === "stopped"
                  ? "Stopped taking a snapshot of the preview page"
                  : "Taking a snapshot of the preview page",
    },
  ],
  [
    "Use\nUsing\nUsed\nthe preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Using the preview browser"
          : vars.status === "completed"
            ? "Used the preview browser"
            : vars.status === "failed"
              ? "Failed to use the preview browser"
              : vars.status === "declined"
                ? "Declined to use the preview browser"
                : vars.status === "stopped"
                  ? "Stopped using the preview browser"
                  : "Using the preview browser",
    },
  ],
  [
    "Click\nClicking\nClicked\nin the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Clicking in the preview browser"
          : vars.status === "completed"
            ? "Clicked in the preview browser"
            : vars.status === "failed"
              ? "Failed to click in the preview browser"
              : vars.status === "declined"
                ? "Declined to click in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped clicking in the preview browser"
                  : "Clicking in the preview browser",
    },
  ],
  [
    "Press\nPressing\nPressed\na key in the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Pressing a key in the preview browser"
          : vars.status === "completed"
            ? "Pressed a key in the preview browser"
            : vars.status === "failed"
              ? "Failed to press a key in the preview browser"
              : vars.status === "declined"
                ? "Declined to press a key in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped pressing a key in the preview browser"
                  : "Pressing a key in the preview browser",
    },
  ],
  [
    "Type\nTyping\nTyped\nin the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Typing in the preview browser"
          : vars.status === "completed"
            ? "Typed in the preview browser"
            : vars.status === "failed"
              ? "Failed to type in the preview browser"
              : vars.status === "declined"
                ? "Declined to type in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped typing in the preview browser"
                  : "Typing in the preview browser",
    },
  ],
  [
    "Hover\nHovering\nHovered\nin the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Hovering in the preview browser"
          : vars.status === "completed"
            ? "Hovered in the preview browser"
            : vars.status === "failed"
              ? "Failed to hover in the preview browser"
              : vars.status === "declined"
                ? "Declined to hover in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped hovering in the preview browser"
                  : "Hovering in the preview browser",
    },
  ],
  [
    "Choose\nChoosing\nChose\nan option in the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Choosing an option in the preview browser"
          : vars.status === "completed"
            ? "Chose an option in the preview browser"
            : vars.status === "failed"
              ? "Failed to choose an option in the preview browser"
              : vars.status === "declined"
                ? "Declined to choose an option in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped choosing an option in the preview browser"
                  : "Choosing an option in the preview browser",
    },
  ],
  [
    "Drag\nDragging\nDragged\nin the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Dragging in the preview browser"
          : vars.status === "completed"
            ? "Dragged in the preview browser"
            : vars.status === "failed"
              ? "Failed to drag in the preview browser"
              : vars.status === "declined"
                ? "Declined to drag in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped dragging in the preview browser"
                  : "Dragging in the preview browser",
    },
  ],
  [
    "Upload\nUploading\nUploaded\nfiles to the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Uploading files to the preview browser"
          : vars.status === "completed"
            ? "Uploaded files to the preview browser"
            : vars.status === "failed"
              ? "Failed to upload files to the preview browser"
              : vars.status === "declined"
                ? "Declined to upload files to the preview browser"
                : vars.status === "stopped"
                  ? "Stopped uploading files to the preview browser"
                  : "Uploading files to the preview browser",
    },
  ],
  [
    "Scroll\nScrolling\nScrolled\nthe preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Scrolling the preview browser"
          : vars.status === "completed"
            ? "Scrolled the preview browser"
            : vars.status === "failed"
              ? "Failed to scroll the preview browser"
              : vars.status === "declined"
                ? "Declined to scroll the preview browser"
                : vars.status === "stopped"
                  ? "Stopped scrolling the preview browser"
                  : "Scrolling the preview browser",
    },
  ],
  [
    "Resize\nResizing\nResized\nthe preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Resizing the preview browser"
          : vars.status === "completed"
            ? "Resized the preview browser"
            : vars.status === "failed"
              ? "Failed to resize the preview browser"
              : vars.status === "declined"
                ? "Declined to resize the preview browser"
                : vars.status === "stopped"
                  ? "Stopped resizing the preview browser"
                  : "Resizing the preview browser",
    },
  ],
  [
    "Evaluate\nEvaluating\nEvaluated\nscript in the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Evaluating script in the preview browser"
          : vars.status === "completed"
            ? "Evaluated script in the preview browser"
            : vars.status === "failed"
              ? "Failed to evaluate script in the preview browser"
              : vars.status === "declined"
                ? "Declined to evaluate script in the preview browser"
                : vars.status === "stopped"
                  ? "Stopped evaluating script in the preview browser"
                  : "Evaluating script in the preview browser",
    },
  ],
  [
    "Wait\nWaiting\nWaited\nfor the preview page",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Waiting for the preview page"
          : vars.status === "completed"
            ? "Waited for the preview page"
            : vars.status === "failed"
              ? "Failed to wait for the preview page"
              : vars.status === "declined"
                ? "Declined to wait for the preview page"
                : vars.status === "stopped"
                  ? "Stopped waiting for the preview page"
                  : "Waiting for the preview page",
    },
  ],
  [
    "Set\nSetting\nSet\npreview browser appearance",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Setting preview browser appearance"
          : vars.status === "completed"
            ? "Set preview browser appearance"
            : vars.status === "failed"
              ? "Failed to set preview browser appearance"
              : vars.status === "declined"
                ? "Declined to set preview browser appearance"
                : vars.status === "stopped"
                  ? "Stopped setting preview browser appearance"
                  : "Setting preview browser appearance",
    },
  ],
  [
    "Start\nStarting\nStarted\nrecording the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Starting recording the preview browser"
          : vars.status === "completed"
            ? "Started recording the preview browser"
            : vars.status === "failed"
              ? "Failed to start recording the preview browser"
              : vars.status === "declined"
                ? "Declined to start recording the preview browser"
                : vars.status === "stopped"
                  ? "Stopped starting recording the preview browser"
                  : "Starting recording the preview browser",
    },
  ],
  [
    "Stop\nStopping\nStopped\nrecording the preview browser",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Stopping recording the preview browser"
          : vars.status === "completed"
            ? "Stopped recording the preview browser"
            : vars.status === "failed"
              ? "Failed to stop recording the preview browser"
              : vars.status === "declined"
                ? "Declined to stop recording the preview browser"
                : vars.status === "stopped"
                  ? "Stopped stopping recording the preview browser"
                  : "Stopping recording the preview browser",
    },
  ],
  [
    "List\nListing\nListed\nsimulators and emulators",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing simulators and emulators"
          : vars.status === "completed"
            ? "Listed simulators and emulators"
            : vars.status === "failed"
              ? "Failed to list simulators and emulators"
              : vars.status === "declined"
                ? "Declined to list simulators and emulators"
                : vars.status === "stopped"
                  ? "Stopped listing simulators and emulators"
                  : "Listing simulators and emulators",
    },
  ],
  [
    "Open\nOpening\nOpened\na device in the Device panel",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Opening a device in the Device panel"
          : vars.status === "completed"
            ? "Opened a device in the Device panel"
            : vars.status === "failed"
              ? "Failed to open a device in the Device panel"
              : vars.status === "declined"
                ? "Declined to open a device in the Device panel"
                : vars.status === "stopped"
                  ? "Stopped opening a device in the Device panel"
                  : "Opening a device in the Device panel",
    },
  ],
  [
    "Take a screenshot of\nTaking a screenshot of\nTook a screenshot of\nthe device",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Taking a screenshot of the device"
          : vars.status === "completed"
            ? "Took a screenshot of the device"
            : vars.status === "failed"
              ? "Failed to take a screenshot of the device"
              : vars.status === "declined"
                ? "Declined to take a screenshot of the device"
                : vars.status === "stopped"
                  ? "Stopped taking a screenshot of the device"
                  : "Taking a screenshot of the device",
    },
  ],
  [
    "Close\nClosing\nClosed\na device",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Closing a device"
          : vars.status === "completed"
            ? "Closed a device"
            : vars.status === "failed"
              ? "Failed to close a device"
              : vars.status === "declined"
                ? "Declined to close a device"
                : vars.status === "stopped"
                  ? "Stopped closing a device"
                  : "Closing a device",
    },
  ],
  [
    "Run\nRunning\nRequested a run of\na scheduled task",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Running a scheduled task"
          : vars.status === "completed"
            ? "Requested a run of a scheduled task"
            : vars.status === "failed"
              ? "Failed to run a scheduled task"
              : vars.status === "declined"
                ? "Declined to run a scheduled task"
                : vars.status === "stopped"
                  ? "Stopped running a scheduled task"
                  : "Running a scheduled task",
    },
  ],
  [
    "Manage\nManaging\nManaged\nqueued messages",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Managing queued messages"
          : vars.status === "completed"
            ? "Managed queued messages"
            : vars.status === "failed"
              ? "Failed to manage queued messages"
              : vars.status === "declined"
                ? "Declined to manage queued messages"
                : vars.status === "stopped"
                  ? "Stopped managing queued messages"
                  : "Managing queued messages",
    },
  ],
  [
    "Handle\nHandling\nHandled\npending questions",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Handling pending questions"
          : vars.status === "completed"
            ? "Handled pending questions"
            : vars.status === "failed"
              ? "Failed to handle pending questions"
              : vars.status === "declined"
                ? "Declined to handle pending questions"
                : vars.status === "stopped"
                  ? "Stopped handling pending questions"
                  : "Handling pending questions",
    },
  ],
  [
    "List\nListing\nListed\nqueued messages",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing queued messages"
          : vars.status === "completed"
            ? "Listed queued messages"
            : vars.status === "failed"
              ? "Failed to list queued messages"
              : vars.status === "declined"
                ? "Declined to list queued messages"
                : vars.status === "stopped"
                  ? "Stopped listing queued messages"
                  : "Listing queued messages",
    },
  ],
  [
    "Read\nReading\nRead\na queued message",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading a queued message"
          : vars.status === "completed"
            ? "Read a queued message"
            : vars.status === "failed"
              ? "Failed to read a queued message"
              : vars.status === "declined"
                ? "Declined to read a queued message"
                : vars.status === "stopped"
                  ? "Stopped reading a queued message"
                  : "Reading a queued message",
    },
  ],
  [
    "Edit\nEditing\nEdited\na queued message",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Editing a queued message"
          : vars.status === "completed"
            ? "Edited a queued message"
            : vars.status === "failed"
              ? "Failed to edit a queued message"
              : vars.status === "declined"
                ? "Declined to edit a queued message"
                : vars.status === "stopped"
                  ? "Stopped editing a queued message"
                  : "Editing a queued message",
    },
  ],
  [
    "Cancel\nCanceling\nRequested cancellation of\na queued run",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Canceling a queued run"
          : vars.status === "completed"
            ? "Requested cancellation of a queued run"
            : vars.status === "failed"
              ? "Failed to cancel a queued run"
              : vars.status === "declined"
                ? "Declined to cancel a queued run"
                : vars.status === "stopped"
                  ? "Stopped canceling a queued run"
                  : "Canceling a queued run",
    },
  ],
  [
    "Reorder\nReordering\nReordered\na queued run",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reordering a queued run"
          : vars.status === "completed"
            ? "Reordered a queued run"
            : vars.status === "failed"
              ? "Failed to reorder a queued run"
              : vars.status === "declined"
                ? "Declined to reorder a queued run"
                : vars.status === "stopped"
                  ? "Stopped reordering a queued run"
                  : "Reordering a queued run",
    },
  ],
  [
    "Steer with\nSteering with\nRequested steering with\na queued message",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Steering with a queued message"
          : vars.status === "completed"
            ? "Requested steering with a queued message"
            : vars.status === "failed"
              ? "Failed to steer with a queued message"
              : vars.status === "declined"
                ? "Declined to steer with a queued message"
                : vars.status === "stopped"
                  ? "Stopped steering with a queued message"
                  : "Steering with a queued message",
    },
  ],
  [
    "List\nListing\nListed\npending questions",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing pending questions"
          : vars.status === "completed"
            ? "Listed pending questions"
            : vars.status === "failed"
              ? "Failed to list pending questions"
              : vars.status === "declined"
                ? "Declined to list pending questions"
                : vars.status === "stopped"
                  ? "Stopped listing pending questions"
                  : "Listing pending questions",
    },
  ],
  [
    "Read\nReading\nRead\npending questions",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading pending questions"
          : vars.status === "completed"
            ? "Read pending questions"
            : vars.status === "failed"
              ? "Failed to read pending questions"
              : vars.status === "declined"
                ? "Declined to read pending questions"
                : vars.status === "stopped"
                  ? "Stopped reading pending questions"
                  : "Reading pending questions",
    },
  ],
  [
    "Answer\nAnswering\nAnswered\npending questions",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Answering pending questions"
          : vars.status === "completed"
            ? "Answered pending questions"
            : vars.status === "failed"
              ? "Failed to answer pending questions"
              : vars.status === "declined"
                ? "Declined to answer pending questions"
                : vars.status === "stopped"
                  ? "Stopped answering pending questions"
                  : "Answering pending questions",
    },
  ],
  [
    "Read\nReading\nRead\nthread configuration",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading thread configuration"
          : vars.status === "completed"
            ? "Read thread configuration"
            : vars.status === "failed"
              ? "Failed to read thread configuration"
              : vars.status === "declined"
                ? "Declined to read thread configuration"
                : vars.status === "stopped"
                  ? "Stopped reading thread configuration"
                  : "Reading thread configuration",
    },
  ],
  [
    "Use\nUsing\nUsed\nthread model settings",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Using thread model settings"
          : vars.status === "completed"
            ? "Used thread model settings"
            : vars.status === "failed"
              ? "Failed to use thread model settings"
              : vars.status === "declined"
                ? "Declined to use thread model settings"
                : vars.status === "stopped"
                  ? "Stopped using thread model settings"
                  : "Using thread model settings",
    },
  ],
  [
    "Use\nUsing\nUsed\nthread transfers",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Using thread transfers"
          : vars.status === "completed"
            ? "Used thread transfers"
            : vars.status === "failed"
              ? "Failed to use thread transfers"
              : vars.status === "declined"
                ? "Declined to use thread transfers"
                : vars.status === "stopped"
                  ? "Stopped using thread transfers"
                  : "Using thread transfers",
    },
  ],
  [
    "Fork\nForking\nRequested a fork of\nthis thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Forking this thread"
          : vars.status === "completed"
            ? "Requested a fork of this thread"
            : vars.status === "failed"
              ? "Failed to fork this thread"
              : vars.status === "declined"
                ? "Declined to fork this thread"
                : vars.status === "stopped"
                  ? "Stopped forking this thread"
                  : "Forking this thread",
    },
  ],
  [
    "Merge\nMerging\nRequested a merge of\nthread context",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Merging thread context"
          : vars.status === "completed"
            ? "Requested a merge of thread context"
            : vars.status === "failed"
              ? "Failed to merge thread context"
              : vars.status === "declined"
                ? "Declined to merge thread context"
                : vars.status === "stopped"
                  ? "Stopped merging thread context"
                  : "Merging thread context",
    },
  ],
  [
    "Search\nSearching\nSearched\nthread content",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Searching thread content"
          : vars.status === "completed"
            ? "Searched thread content"
            : vars.status === "failed"
              ? "Failed to search thread content"
              : vars.status === "declined"
                ? "Declined to search thread content"
                : vars.status === "stopped"
                  ? "Stopped searching thread content"
                  : "Searching thread content",
    },
  ],
  [
    "Read\nReading\nRead\nthread transfers",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading thread transfers"
          : vars.status === "completed"
            ? "Read thread transfers"
            : vars.status === "failed"
              ? "Failed to read thread transfers"
              : vars.status === "declined"
                ? "Declined to read thread transfers"
                : vars.status === "stopped"
                  ? "Stopped reading thread transfers"
                  : "Reading thread transfers",
    },
  ],
  [
    "Organize\nOrganizing\nOrganized\na thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Organizing a thread"
          : vars.status === "completed"
            ? "Organized a thread"
            : vars.status === "failed"
              ? "Failed to organize a thread"
              : vars.status === "declined"
                ? "Declined to organize a thread"
                : vars.status === "stopped"
                  ? "Stopped organizing a thread"
                  : "Organizing a thread",
    },
  ],
  [
    "Update\nUpdating\nUpdated\nT3 thread metadata",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Updating T3 thread metadata"
          : vars.status === "completed"
            ? "Updated T3 thread metadata"
            : vars.status === "failed"
              ? "Failed to update T3 thread metadata"
              : vars.status === "declined"
                ? "Declined to update T3 thread metadata"
                : vars.status === "stopped"
                  ? "Stopped updating T3 thread metadata"
                  : "Updating T3 thread metadata",
    },
  ],
  [
    "List\nListing\nListed\nworkspace branches",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing workspace branches"
          : vars.status === "completed"
            ? "Listed workspace branches"
            : vars.status === "failed"
              ? "Failed to list workspace branches"
              : vars.status === "declined"
                ? "Declined to list workspace branches"
                : vars.status === "stopped"
                  ? "Stopped listing workspace branches"
                  : "Listing workspace branches",
    },
  ],
  [
    "List\nListing\nListed\npreview tabs",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing preview tabs"
          : vars.status === "completed"
            ? "Listed preview tabs"
            : vars.status === "failed"
              ? "Failed to list preview tabs"
              : vars.status === "declined"
                ? "Declined to list preview tabs"
                : vars.status === "stopped"
                  ? "Stopped listing preview tabs"
                  : "Listing preview tabs",
    },
  ],
  [
    "Close\nClosing\nClosed\na preview tab",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Closing a preview tab"
          : vars.status === "completed"
            ? "Closed a preview tab"
            : vars.status === "failed"
              ? "Failed to close a preview tab"
              : vars.status === "declined"
                ? "Declined to close a preview tab"
                : vars.status === "stopped"
                  ? "Stopped closing a preview tab"
                  : "Closing a preview tab",
    },
  ],
  [
    "Read\nReading\nRead\nenvironment preferences",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading environment preferences"
          : vars.status === "completed"
            ? "Read environment preferences"
            : vars.status === "failed"
              ? "Failed to read environment preferences"
              : vars.status === "declined"
                ? "Declined to read environment preferences"
                : vars.status === "stopped"
                  ? "Stopped reading environment preferences"
                  : "Reading environment preferences",
    },
  ],
  [
    "List\nListing\nListed\nlinked environments",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing linked environments"
          : vars.status === "completed"
            ? "Listed linked environments"
            : vars.status === "failed"
              ? "Failed to list linked environments"
              : vars.status === "declined"
                ? "Declined to list linked environments"
                : vars.status === "stopped"
                  ? "Stopped listing linked environments"
                  : "Listing linked environments",
    },
  ],
  [
    "Ask to link\nAsking to link\nAsked to link\nan environment",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Asking to link an environment"
          : vars.status === "completed"
            ? "Asked to link an environment"
            : vars.status === "failed"
              ? "Failed to ask to link an environment"
              : vars.status === "declined"
                ? "Declined to ask to link an environment"
                : vars.status === "stopped"
                  ? "Stopped asking to link an environment"
                  : "Asking to link an environment",
    },
  ],
  [
    "Forget\nForgetting\nForgot\na linked environment",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Forgetting a linked environment"
          : vars.status === "completed"
            ? "Forgot a linked environment"
            : vars.status === "failed"
              ? "Failed to forget a linked environment"
              : vars.status === "declined"
                ? "Declined to forget a linked environment"
                : vars.status === "stopped"
                  ? "Stopped forgetting a linked environment"
                  : "Forgetting a linked environment",
    },
  ],
  [
    "Update\nUpdating\nUpdated\nenvironment preferences",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Updating environment preferences"
          : vars.status === "completed"
            ? "Updated environment preferences"
            : vars.status === "failed"
              ? "Failed to update environment preferences"
              : vars.status === "declined"
                ? "Declined to update environment preferences"
                : vars.status === "stopped"
                  ? "Stopped updating environment preferences"
                  : "Updating environment preferences",
    },
  ],
  [
    "Read\nReading\nRead\nthemes",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading themes"
          : vars.status === "completed"
            ? "Read themes"
            : vars.status === "failed"
              ? "Failed to read themes"
              : vars.status === "declined"
                ? "Declined to read themes"
                : vars.status === "stopped"
                  ? "Stopped reading themes"
                  : "Reading themes",
    },
  ],
  [
    "Set\nSetting\nSet\nthe theme",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Setting the theme"
          : vars.status === "completed"
            ? "Set the theme"
            : vars.status === "failed"
              ? "Failed to set the theme"
              : vars.status === "declined"
                ? "Declined to set the theme"
                : vars.status === "stopped"
                  ? "Stopped setting the theme"
                  : "Setting the theme",
    },
  ],
  [
    "Launch\nLaunching\nLaunched\na project thread",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Launching a project thread"
          : vars.status === "completed"
            ? "Launched a project thread"
            : vars.status === "failed"
              ? "Failed to launch a project thread"
              : vars.status === "declined"
                ? "Declined to launch a project thread"
                : vars.status === "stopped"
                  ? "Stopped launching a project thread"
                  : "Launching a project thread",
    },
  ],
  [
    "List\nListing\nListed\nprojects",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Listing projects"
          : vars.status === "completed"
            ? "Listed projects"
            : vars.status === "failed"
              ? "Failed to list projects"
              : vars.status === "declined"
                ? "Declined to list projects"
                : vars.status === "stopped"
                  ? "Stopped listing projects"
                  : "Listing projects",
    },
  ],
  [
    "Read\nReading\nRead\na project",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Reading a project"
          : vars.status === "completed"
            ? "Read a project"
            : vars.status === "failed"
              ? "Failed to read a project"
              : vars.status === "declined"
                ? "Declined to read a project"
                : vars.status === "stopped"
                  ? "Stopped reading a project"
                  : "Reading a project",
    },
  ],
  [
    "Register\nRegistering\nRegistered\na project",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Registering a project"
          : vars.status === "completed"
            ? "Registered a project"
            : vars.status === "failed"
              ? "Failed to register a project"
              : vars.status === "declined"
                ? "Declined to register a project"
                : vars.status === "stopped"
                  ? "Stopped registering a project"
                  : "Registering a project",
    },
  ],
  [
    "Update\nUpdating\nUpdated\na project",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Updating a project"
          : vars.status === "completed"
            ? "Updated a project"
            : vars.status === "failed"
              ? "Failed to update a project"
              : vars.status === "declined"
                ? "Declined to update a project"
                : vars.status === "stopped"
                  ? "Stopped updating a project"
                  : "Updating a project",
    },
  ],
  [
    "Delete\nDeleting\nDeleted\na project",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Deleting a project"
          : vars.status === "completed"
            ? "Deleted a project"
            : vars.status === "failed"
              ? "Failed to delete a project"
              : vars.status === "declined"
                ? "Declined to delete a project"
                : vars.status === "stopped"
                  ? "Stopped deleting a project"
                  : "Deleting a project",
    },
  ],
  [
    "Clone\nCloning\nCloned\na repository",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Cloning a repository"
          : vars.status === "completed"
            ? "Cloned a repository"
            : vars.status === "failed"
              ? "Failed to clone a repository"
              : vars.status === "declined"
                ? "Declined to clone a repository"
                : vars.status === "stopped"
                  ? "Stopped cloning a repository"
                  : "Cloning a repository",
    },
  ],
  [
    "Prepare\nPreparing\nPrepared\nan attachment upload",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Preparing an attachment upload"
          : vars.status === "completed"
            ? "Prepared an attachment upload"
            : vars.status === "failed"
              ? "Failed to prepare an attachment upload"
              : vars.status === "declined"
                ? "Declined to prepare an attachment upload"
                : vars.status === "stopped"
                  ? "Stopped preparing an attachment upload"
                  : "Preparing an attachment upload",
    },
  ],
  [
    "Discard\nDiscarding\nDiscarded\na pending attachment",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Discarding a pending attachment"
          : vars.status === "completed"
            ? "Discarded a pending attachment"
            : vars.status === "failed"
              ? "Failed to discard a pending attachment"
              : vars.status === "declined"
                ? "Declined to discard a pending attachment"
                : vars.status === "stopped"
                  ? "Stopped discarding a pending attachment"
                  : "Discarding a pending attachment",
    },
  ],
  [
    "Send\nSending\nSent\nattachments",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Sending attachments"
          : vars.status === "completed"
            ? "Sent attachments"
            : vars.status === "failed"
              ? "Failed to send attachments"
              : vars.status === "declined"
                ? "Declined to send attachments"
                : vars.status === "stopped"
                  ? "Stopped sending attachments"
                  : "Sending attachments",
    },
  ],
  [
    "Preview\nPreviewing\nPreviewed\nan HTML page",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Previewing an HTML page"
          : vars.status === "completed"
            ? "Previewed an HTML page"
            : vars.status === "failed"
              ? "Failed to preview an HTML page"
              : vars.status === "declined"
                ? "Declined to preview an HTML page"
                : vars.status === "stopped"
                  ? "Stopped previewing an HTML page"
                  : "Previewing an HTML page",
    },
  ],
  [
    "Render\nRendering\nRendered\nan HTML page",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Rendering an HTML page"
          : vars.status === "completed"
            ? "Rendered an HTML page"
            : vars.status === "failed"
              ? "Failed to render an HTML page"
              : vars.status === "declined"
                ? "Declined to render an HTML page"
                : vars.status === "stopped"
                  ? "Stopped rendering an HTML page"
                  : "Rendering an HTML page",
    },
  ],
  [
    "Send\nSending\nSent\na message",
    {
      detail: (vars: { readonly status: string | number }) =>
        vars.status === "inProgress"
          ? "Sending a message"
          : vars.status === "completed"
            ? "Sent a message"
            : vars.status === "failed"
              ? "Failed to send a message"
              : vars.status === "declined"
                ? "Declined to send a message"
                : vars.status === "stopped"
                  ? "Stopped sending a message"
                  : "Sending a message",
    },
  ],
]);
