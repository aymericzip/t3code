import { requireOptionalNativeModule } from "expo";
import type { RecorderState, RecordingStatus } from "expo-audio";
import { messageWithValues } from "../i18n/messages";
import { Platform } from "react-native";
import type { NativeVoiceRecorder } from "../features/voice-input/lazyVoiceRecorder";
import { m } from "../i18n/messages";

import {
  VoiceTranscriptionError,
  throwIfVoiceTranscriptionAborted,
  type VoiceTranscriber,
} from "@t3tools/client-runtime/voice-input";

type PreparedGoogleTranscription = { readonly locale: string; readonly mode: number };

type GoogleTranscriptionModule = {
  checkAvailability(): Promise<boolean>;
  prepare(id: number): Promise<PreparedGoogleTranscription>;
  transcribe(id: number, uri: string, locale: string, mode: number): Promise<string>;
  cancel(id: number): Promise<void>;
  readonly LiveVoiceRecorder?: new () => NativeVoiceRecorder<RecordingStatus, RecorderState>;
  startLive?(id: number, uri: string, locale: string, mode: number): Promise<string>;
};

const native = requireOptionalNativeModule<GoogleTranscriptionModule>("T3VoiceTranscription");

const nativeErrorMessages: Readonly<Record<string, string>> = {
  unavailable: "i18n:on_device_voice_transcription_is_not_available_for_this",
  storage: "i18n:not_enough_storage_for_on_device_dictation_free_device",
  quota: "i18n:on_device_speech_quota_reached_let_the_device_rest",
  "no-speech": "i18n:no_speech_was_detected_speak_again_and_retry_dictation",
  busy: "i18n:on_device_speech_is_busy_wait_for_it_to",
  "needs-update": messageWithValues("i18n:update_platform_and_its_on_device_speech_services_then", { platform: "Android" }),
  "download-failed": "i18n:speech_model_download_failed_check_your_network_connection_and",
  "audio-overflow": "i18n:the_speech_engine_could_not_process_the_complete_recording",
  "incomplete-audio": "i18n:speech_recognition_could_not_process_the_complete_recording_no",
};

let nextOperationId = 0;

export function createLiveVoiceRecorder() {
  return Number(Platform.Version) >= 31 && native?.LiveVoiceRecorder
    ? new native.LiveVoiceRecorder()
    : null;
}

export async function getLocalVoiceTranscriber(): Promise<VoiceTranscriber | null> {
  if (!native || !(await native.checkAvailability())) return null;
  const module = native;
  return {
    prepare: async ({ signal }) => {
      const prepared = await runOperation(module, signal, "preparation-failed", (id) =>
        module.prepare(id),
      );
      const startLive = module.startLive?.bind(module);
      return {
        locale: prepared.locale,
        ...(module.LiveVoiceRecorder && startLive
          ? {
              start: (uri: string, { signal }: { signal: AbortSignal }) =>
                runOperation(module, signal, "transcription-failed", (id) =>
                  startLive(id, uri, prepared.locale, prepared.mode),
                ),
            }
          : {}),
        transcribe: (uri, { signal }) =>
          runOperation(module, signal, "transcription-failed", (id) =>
            module.transcribe(id, uri, prepared.locale, prepared.mode),
          ),
      };
    },
  };
}

async function runOperation<T>(
  module: GoogleTranscriptionModule,
  signal: AbortSignal,
  fallbackCode: "preparation-failed" | "transcription-failed",
  operation: (id: number) => Promise<T>,
): Promise<T> {
  throwIfVoiceTranscriptionAborted(signal);
  const id = ++nextOperationId;
  let cancellation: Promise<void> | undefined;
  const abort = () => {
    cancellation = module.cancel(id).catch(() => {});
  };
  signal.addEventListener("abort", abort, { once: true });
  try {
    const result = await operation(id);
    throwIfVoiceTranscriptionAborted(signal);
    return result;
  } catch (error) {
    throwIfVoiceTranscriptionAborted(signal);
    const code =
      typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
    const nativeMessage = typeof code === "string" ? nativeErrorMessages[code] : undefined;
    throw new VoiceTranscriptionError({
      code: code === "unavailable" || code === "unsupported-locale" ? code : fallbackCode,
      message:
        (nativeMessage && m(nativeMessage)) ??
        (fallbackCode === "preparation-failed"
          ? m(
              messageWithValues("i18n:voice_transcription_could_not_prepare_this_language_check_service", { service: "Google speech services" }),
            )
          : m("i18n:voice_transcription_failed")),
      cause: error,
    });
  } finally {
    signal.removeEventListener("abort", abort);
    await cancellation;
  }
}
