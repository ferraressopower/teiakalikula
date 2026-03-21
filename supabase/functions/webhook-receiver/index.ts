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

    // Resolve effective user id (JWT first, then payload fallback)
    const effectiveUserId = userId ?? payload?.user_id ?? null;

    // Server-side deduplication for user_login events (120s window)
    const LOGIN_EVENT_DEDUP_WINDOW_MS = 120_000;
    if (event_type === "user_login" && effectiveUserId) {
      const windowStart = new Date(Date.now() - LOGIN_EVENT_DEDUP_WINDOW_MS).toISOString();
      const { data: existing } = await adminClient
        .from("admin_events_log")
        .select("id")
        .eq("event_type", "user_login")
        .eq("user_id", effectiveUserId)
        .gte("received_at", windowStart)
        .limit(1);

      if (existing && existing.length > 0) {
        console.log(`user_login deduped for user ${effectiveUserId} (existing event within 120s)`);
        return new Response(
          JSON.stringify({ success: true, deduped: true, event_type }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // 1. Save event to admin_events_log
    const { error: insertError } = await adminClient
      .from("admin_events_log")
      .insert({
        event_type,
        payload: payload ?? null,
        user_id: effectiveUserId,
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
      subscribedEndpoints.map((ep) => dispatchWebhook(adminClient, ep, event_type, payload, effectiveUserId))
    );

    console.log(`Event ${event_type}: saved, dispatched to ${subscribedEndpoints.length} endpoints`);

    // 4. Execute automations matching this event
    await executeAutomations(adminClient, supabaseUrl, serviceRoleKey, event_type, payload, effectiveUserId);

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

async function executeAutomations(
  adminClient: any,
  supabaseUrl: string,
  serviceRoleKey: string,
  eventType: string,
  payload: any,
  userId: string | null
) {
  try {
    const { data: automations } = await adminClient
      .from("admin_automations")
      .select("*")
      .eq("is_active", true)
      .eq("trigger_event", eventType);

    if (!automations || automations.length === 0) return;

    for (const automation of automations) {
      // Deduplication: skip if this automation was already triggered for this user within 24h
      if (userId) {
        const dedupWindow = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { data: existingLog } = await adminClient
          .from("admin_automation_logs")
          .select("id")
          .eq("automation_id", automation.id)
          .eq("user_id", userId)
          .gte("executed_at", dedupWindow)
          .limit(1);

        if (existingLog && existingLog.length > 0) {
          console.log(`Automation "${automation.name}" already triggered for user ${userId} within 24h, skipping`);
          continue;
        }
      }

      const { data: actions } = await adminClient
        .from("admin_automation_actions")
        .select("*")
        .eq("automation_id", automation.id)
        .order("execution_order", { ascending: true });

      if (!actions || actions.length === 0) continue;

      // CHAIN SCHEDULING: execute immediate actions, then schedule only the FIRST delayed action
      let firstDelayedScheduled = false;
      let cumulativeDelay = 0;

      for (const action of actions) {
        const config = action.config || {};
        const delayMinutes = config.delay_minutes || 0;
        cumulativeDelay += delayMinutes;

        // If action has cumulative delay > 0, schedule only this one and stop
        if (cumulativeDelay > 0) {
          if (!firstDelayedScheduled) {
            const scheduledFor = new Date(Date.now() + cumulativeDelay * 60 * 1000).toISOString();
            await adminClient.from("admin_scheduled_actions").insert({
              automation_id: automation.id,
              action_type: action.action_type,
              action_config: config,
              user_id: userId,
              trigger_event: eventType,
              payload: {
                event: eventType,
                user_id: userId,
                data: payload,
                _action_id: action.id,
                _execution_order: action.execution_order,
                _cumulative_delay: cumulativeDelay,
              },
              scheduled_for: scheduledFor,
              status: "pending",
            });

            await adminClient.from("admin_automation_logs").insert({
              automation_id: automation.id,
              automation_name: automation.name,
              trigger_event: eventType,
              action_type: action.action_type,
              status: "pending",
              error_message: `Agendado para ${scheduledFor}`,
              payload: { event: eventType, user_id: userId, data: payload },
              user_id: userId,
            });

            firstDelayedScheduled = true;
          }
          // Skip all subsequent delayed actions — they'll be chained by process-scheduled-actions
          continue;
        }

        // Execute immediately (delay 0)
        let status = "success";
        let errorMessage: string | null = null;

        try {
          if (action.action_type === "send_email") {
            let toEmail = config.custom_email;
            let userName = "";
            let userEmail = "";

            if (config.recipient !== "custom" && userId) {
              const { data: profile } = await adminClient
                .from("profiles")
                .select("display_name")
                .eq("user_id", userId)
                .single();

              const { data: authUser } = await adminClient.auth.admin.getUserById(userId);
              toEmail = authUser?.user?.email;
              userName = profile?.display_name || "";
              userEmail = toEmail || "";
            }

            if (!toEmail && config.recipient !== "custom" && payload?.email) {
              toEmail = payload.email;
              userEmail = payload.email;
              console.log("send_email: using email from event payload as fallback:", toEmail);
            }

            if (!toEmail) throw new Error("No recipient email");

            const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-automation-email`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${serviceRoleKey}`,
              },
              body: JSON.stringify({
                to: toEmail,
                subject: config.subject || "Automação",
                body: config.body || "",
                user_name: userName,
                user_email: userEmail,
                event_type: eventType,
                automation_id: automation.id,
                action_id: action.id,
                tracking_user_id: userId,
              }),
            });

            if (!emailRes.ok) {
              const errBody = await emailRes.text();
              throw new Error(`Email failed: ${errBody}`);
            }
          } else if (action.action_type === "webhook") {
            let headers: Record<string, string> = { "Content-Type": "application/json" };
            if (config.headers) {
              try {
                const parsed = typeof config.headers === "string" ? JSON.parse(config.headers) : config.headers;
                headers = { ...headers, ...parsed };
              } catch {}
            }
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);
            const res = await fetch(config.url, {
              method: "POST",
              headers,
              body: JSON.stringify({ event: eventType, user_id: userId, data: payload }),
              signal: controller.signal,
            });
            clearTimeout(timeoutId);
            if (!res.ok) {
              status = "failed";
              errorMessage = `HTTP ${res.status}`;
            }
          } else if (action.action_type === "notification") {
            if (config.target === "all_admins") {
              const { data: admins } = await adminClient
                .from("user_roles")
                .select("user_id")
                .eq("role", "admin");
              for (const admin of admins || []) {
                await adminClient.from("notifications").insert({
                  user_id: admin.user_id,
                  type: "automation",
                  title: config.title || "Automação",
                  message: config.message || "",
                });
              }
            } else if (userId) {
              await adminClient.from("notifications").insert({
                user_id: userId,
                type: "automation",
                title: config.title || "Automação",
                message: config.message || "",
              });
            }
          } else if (action.action_type === "add_to_group") {
            if (config.group_id && userId) {
              await adminClient.from("group_members").insert({
                group_id: config.group_id,
                user_id: userId,
              });
            }
          }
        } catch (err: any) {
          status = "failed";
          errorMessage = err.message;
        }

        await adminClient.from("admin_automation_logs").insert({
          automation_id: automation.id,
          automation_name: automation.name,
          trigger_event: eventType,
          action_type: action.action_type,
          status,
          error_message: errorMessage,
          payload: { event: eventType, user_id: userId, data: payload },
          user_id: userId,
        });
      }
    }
  } catch (err) {
    console.error("executeAutomations error:", err);
  }
}
