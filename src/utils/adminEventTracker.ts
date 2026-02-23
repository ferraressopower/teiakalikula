import { supabase } from "@/integrations/supabase/client";

const SUPABASE_PROJECT_ID = import.meta.env.VITE_SUPABASE_PROJECT_ID;
const FUNCTION_URL = `https://${SUPABASE_PROJECT_ID}.supabase.co/functions/v1/webhook-receiver`;

export async function trackEvent(
  eventType: string,
  data?: Record<string, unknown>
) {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    };

    if (session?.access_token) {
      headers["Authorization"] = `Bearer ${session.access_token}`;
    }

    // Fire-and-forget
    fetch(FUNCTION_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        event_type: eventType,
        payload: data ?? {},
        source: "frontend",
      }),
    }).catch(() => {
      // Silently ignore errors to not affect user experience
    });
  } catch {
    // Silently ignore
  }
}
