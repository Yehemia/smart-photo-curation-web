"use client";

import { useEffect, useRef } from "react";

interface UseProcessingPollOptions {
  enabled: boolean;
  intervalMs?: number;
  onPoll: () => void | Promise<void>;
}

export function useProcessingPoll({
  enabled,
  intervalMs = 5000,
  onPoll,
}: UseProcessingPollOptions): void {
  const onPollRef = useRef(onPoll);

  useEffect(() => {
    onPollRef.current = onPoll;
  }, [onPoll]);

  useEffect(() => {
    if (!enabled) return;

    let timerId: number | null = null;
    let isDisposed = false;

    const scheduleNext = () => {
      if (isDisposed || document.visibilityState === "hidden") return;
      timerId = window.setTimeout(async () => {
        if (isDisposed || document.visibilityState === "hidden") return;
        await onPollRef.current();
        scheduleNext();
      }, intervalMs);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
      } else {
        void Promise.resolve(onPollRef.current()).finally(() => {
          if (!isDisposed && timerId === null) scheduleNext();
        });
      }
    };

    scheduleNext();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isDisposed = true;
      if (timerId !== null) window.clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled, intervalMs]);
}
