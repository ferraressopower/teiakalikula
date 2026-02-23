import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Validate JWT
    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;

    if (authHeader?.startsWith("Bearer ")) {
      const anonClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const token = authHeader.replace("Bearer ", "");
      const { data, error } = await anonClient.auth.getClaims(token);
      if (!error && data?.claims) {
        userId = data.claims.sub as string;
      }
    }

    const body = await req.json();
    const { event_type, payload, source } = body;

    if (!event_type) {
      return new Response(JSON.stringify({ error: "event_type is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // 1. Save event to admin_events_log
    const { error: insertError } = await adminClient
      .from("admin_events_log")
      .insert({
        event_type,
        payload: payload ?? null,
        user_id: userId,
        source: source ?? "frontend",
      });

    if (insertError) {
      console.error("Failed to save event:", insertError);
    }

    // 2. Find active endpoints subscribed to this event
    const { data: endpoints } = await adminClient
      .from("admin_webhook_endpoints")
      .select("*")
      .eq("is_active", true);

    const subscribedEndpoints = (endpoints ?? []).filter(
      (ep) => !ep.events || ep.events.length === 0 || ep.events.includes(event_type)
    );

    // 3. Dispatch to each endpoint with retries
    const dispatchResults = await Promise.allSettled(
      subscribedEndpoints.map((ep) => dispatchWebhook(adminClient, ep, event_type, payload, userId))
    );

    console.log(`Event ${event_type}: saved, dispatched to ${subscribedEndpoints.length} endpoints`);

    return new Response(
      JSON.stringify({
        success: true,
        event_type,
        endpoints_notified: subscribedEndpoints.length,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("webhook-receiver error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function dispatchWebhook(
  adminClient: any,
  endpoint: any,
  eventType: string,
  payload: any,
  userId: string | null
) {
  const maxRetries = endpoint.max_retries ?? 3;
  const timeoutMs = endpoint.timeout_ms ?? 5000;
  const customHeaders = (endpoint.headers as Record<string, string>) ?? {};

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const webhookPayload = {
        event: eventType,
        timestamp: new Date().toISOString(),
        user_id: userId,
        data: payload,
      };

      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...customHeaders,
        },
        body: JSON.stringify(webhookPayload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseBody = await response.text().catch(() => "");

      await adminClient.from("admin_webhook_logs").insert({
        endpoint_id: endpoint.id,
        event_type: eventType,
        payload: { event: eventType, user_id: userId, data: payload },
        status: response.ok ? "success" : "failed",
        response_status: response.status,
        response_body: responseBody.substring(0, 1000),
        attempt,
        error_message: response.ok ? null : `HTTP ${response.status}`,
      });

      if (response.ok) return;
    } catch (err: any) {
      const errorMsg = err.name === "AbortError" ? "Timeout" : err.message;

      await adminClient.from("admin_webhook_logs").insert({
        endpoint_id: endpoint.id,
        event_type: eventType,
        payload: { event: eventType, user_id: userId, data: payload },
        status: "failed",
        response_status: null,
        response_body: null,
        attempt,
        error_message: errorMsg,
      });
    }

    // Wait before retry (exponential backoff)
    if (attempt < maxRetries) {
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}
