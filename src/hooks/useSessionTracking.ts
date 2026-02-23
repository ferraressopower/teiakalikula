import { useEffect, useRef } from "react";
import { trackEvent } from "@/utils/adminEventTracker";

const PING_INTERVAL_MS = 30_000; // 30 seconds

export function useSessionTracking(userId: string | null) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!userId) return;

    // Fire login event
    trackEvent("user_login", { user_id: userId });

    // Start heartbeat
    intervalRef.current = setInterval(() => {
      trackEvent("session_ping", { user_id: userId });
    }, PING_INTERVAL_MS);

    return () => {
      // Fire logout event on cleanup
      trackEvent("user_logout", { user_id: userId });
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [userId]);
}
