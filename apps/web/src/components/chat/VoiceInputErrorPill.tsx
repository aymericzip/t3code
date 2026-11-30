import type { VoiceInputErrorCode } from "@t3tools/client-runtime/voice-input";
import { useNavigate } from "@tanstack/react-router";
import { CircleAlertIcon, XIcon } from "lucide-react";

import { Button } from "../ui/button";
import { VoiceInputPill } from "./VoiceInputPill";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";

const VOICE_ERROR_LABELS: Readonly<Record<VoiceInputErrorCode, string>> = {
  "microphone-blocked": "Mic blocked",
  "draft-unavailable": "Draft unavailable",
  "already-recording": "Already recording",
  unavailable: "Voice input unavailable",
  "still-transcribing": "Still transcribing",
  "language-unsupported": "Language unsupported",
  "start-failed": "Couldn’t start",
  interrupted: "Recording interrupted",
  "finish-failed": "Couldn’t finish",
  "transcription-failed": "Transcription failed",
  "draft-changed": "Draft changed",
  "no-speech": "No speech heard",
  "microphone-failed": "Mic failed",
  "microphone-disconnected": "Mic disconnected",
};

export function VoiceInputErrorPill(props: {
  error: string | null;
  errorAction: "retry" | "settings" | null;
  errorCode?: VoiceInputErrorCode | undefined;
  disabled?: boolean;
  cancelShortcutLabel?: string | null;
  size?: "default" | "compact" | undefined;
  onRetry(): void;
  onDismiss(): void;
}) {
  const navigate = useNavigate();
  const message = props.error ?? "Voice input failed";
  const openSettings = props.errorAction === "settings";
  const compact = props.size === "compact";
  const errorLabel = props.errorCode ? VOICE_ERROR_LABELS[props.errorCode] : undefined;
  const action = openSettings
    ? { label: "Open voice settings", text: "Settings" }
    : props.errorCode === "transcription-failed"
      ? {
          label: "Retry transcription",
          text: "Retry",
        }
      : { label: "Record again", text: "Record again" };
  return (
    <VoiceInputPill tone="error" size={props.size}>
      <SharedTooltipTrigger
        render={
          <Button
            type="button"
            size={compact ? "icon-xs" : "icon-sm-pill"}
            variant="ghost"
            aria-label="Dismiss voice input error"
            onPointerDown={(event) => event.preventDefault()}
            onClick={props.onDismiss}
            className="shrink-0"
          >
            <XIcon />
          </Button>
        }
        label={props.cancelShortcutLabel ? `Dismiss (${props.cancelShortcutLabel})` : "Dismiss"}
      />
      <SharedTooltipTrigger
        render={
          <span
            tabIndex={0}
            role="status"
            aria-label={message}
            className="flex min-w-0 items-center gap-1.5 rounded-sm text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          />
        }
        label={message}
      >
        <CircleAlertIcon aria-hidden className="size-3.5 shrink-0" />
        <span className="truncate">{errorLabel ? errorLabel : "Voice input failed"}</span>
      </SharedTooltipTrigger>
      {props.errorAction ? (
        <Button
          type="button"
          size={compact ? "xs" : "sm-pill"}
          variant="outline"
          aria-label={action.label}
          disabled={props.disabled}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            if (openSettings) {
              props.onDismiss();
              void navigate({ to: "/settings/voice" });
            } else {
              props.onRetry();
            }
          }}
          className="ms-auto shrink-0"
        >
          {action.text}
        </Button>
      ) : (
        <span aria-hidden className="w-1.5 shrink-0" />
      )}
    </VoiceInputPill>
  );
}
