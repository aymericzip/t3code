import type { ServerProcessSignal } from "@t3tools/contracts";

import { InlineButton } from "../ui/button";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";

const SIGNAL_SHORT_NAMES = { SIGINT: "INT", SIGKILL: "KILL" } as const;

export function ProcessSignalActions({
  disabled,
  onSignal,
}: {
  disabled: boolean;
  onSignal: (signal: ServerProcessSignal) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <SharedTooltipTrigger
        render={
          <InlineButton
            disabled={disabled}
            aria-label={`Send ${"SIGINT"}`}
            tone="muted"
            onClick={() => onSignal("SIGINT")}
          >
            {SIGNAL_SHORT_NAMES.SIGINT}
          </InlineButton>
        }
        label={<>Send {"SIGINT"}</>}
      />
      <SharedTooltipTrigger
        render={
          <InlineButton
            disabled={disabled}
            aria-label={`Send ${"SIGKILL"}`}
            tone="destructive"
            onClick={() => onSignal("SIGKILL")}
          >
            {SIGNAL_SHORT_NAMES.SIGKILL}
          </InlineButton>
        }
        label={<>Send {"SIGKILL"}</>}
      />
    </div>
  );
}
