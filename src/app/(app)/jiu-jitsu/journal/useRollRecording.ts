"use client";

import { useEffect, useRef, useState } from "react";
import { rollAudioLimit, rollRecordingSeconds } from "@/lib/jiu-jitsu-journal";

type Recording = {
  controller: AbortController;
  stream?: MediaStream;
  recorder?: MediaRecorder;
  timer?: ReturnType<typeof setTimeout>;
};

function cleanUp(recording: Recording) {
  clearTimeout(recording.timer);
  for (const track of recording.stream?.getTracks() ?? []) track.stop();
}

export function useRollRecording(onTranscript: (text: string) => void, onError: (message: string) => void) {
  const active = useRef<Recording | null>(null);
  const [phase, setPhase] = useState<"idle" | "requesting" | "recording" | "transcribing">("idle");

  useEffect(() => () => {
    const recording = active.current;
    active.current = null;
    if (!recording) return;
    recording.controller.abort();
    cleanUp(recording);
    if (recording.recorder?.state === "recording") recording.recorder.stop();
  }, []);

  function stop() {
    if (active.current?.recorder?.state === "recording") {
      setPhase("transcribing");
      active.current.recorder.stop();
    }
  }

  async function start() {
    if (active.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onError("Microphone recording is unavailable here. You can type your notes below.");
      return;
    }
    const mimeType = ["audio/mp4", "audio/webm", "audio/ogg"].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      onError("This browser has no supported audio recorder. You can type your notes below.");
      return;
    }

    const recording: Recording = { controller: new AbortController() };
    active.current = recording;
    setPhase("requesting");
    onError("");
    function finish() {
      cleanUp(recording);
      if (active.current === recording) {
        active.current = null;
        setPhase("idle");
      }
    }

    try {
      recording.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (active.current !== recording) {
        cleanUp(recording);
        return;
      }
      const recorder = new MediaRecorder(recording.stream, { mimeType, audioBitsPerSecond: 64000 });
      recording.recorder = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => {
        if (active.current === recording) onError("The microphone stopped unexpectedly. Try again or type your notes.");
        finish();
      };
      recorder.onstop = async () => {
        cleanUp(recording);
        if (active.current !== recording) return;
        setPhase("transcribing");
        try {
          const audio = new Blob(chunks, { type: mimeType });
          if (!audio.size || audio.size > rollAudioLimit) {
            throw new Error("Record a short note of up to one minute.");
          }
          const response = await fetch("/api/jiu-jitsu/journal/transcribe", {
            method: "POST",
            body: audio,
            signal: recording.controller.signal,
          });
          const payload = await response.json().catch(() => null);
          if (!response.ok || typeof payload?.transcript !== "string") {
            throw new Error(payload?.error ?? "Transcription failed. Try again or type your notes.");
          }
          if (active.current === recording) onTranscript(payload.transcript);
        } catch (error) {
          if (active.current === recording) {
            onError(error instanceof Error ? error.message : "Transcription failed. Try again or type your notes.");
          }
        } finally {
          finish();
        }
      };
      recorder.start();
      setPhase("recording");
      recording.timer = setTimeout(stop, rollRecordingSeconds * 1000);
    } catch {
      if (active.current === recording) onError("Couldn’t start the microphone. Check permission or type your notes.");
      finish();
    }
  }

  return { phase, start, stop };
}
