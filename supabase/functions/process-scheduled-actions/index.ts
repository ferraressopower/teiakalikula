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

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Fetch pending actions that are due
    const { data: pendingActions, error } = await adminClient
      .from("admin_scheduled_actions")
      .select("*")
      .eq("status", "pending")
      .lte("scheduled_for", new Date().toISOString())
      .order("scheduled_for", { ascending: true })
      .limit(50);

    if (error) {
      console.error("Error fetching scheduled actions:", error);
      throw error;
    }

    if (!pendingActions || pendingActions.length === 0) {
      return new Response(
        JSON.stringify({ processed: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let processed = 0;

    for (const action of pendingActions) {
      // Mark as processing
      await adminClient
        .from("admin_scheduled_actions")
        .update({ status: "processing" })
        .eq("id", action.id);

      let status = "completed";
      let errorMessage: string | null = null;

      try {
        const config = action.action_config || {};
        // Extract action_id from payload if available (set by webhook-receiver)
        const actionId = action.payload?._action_id || action.id;

        if (action.action_type === "send_email") {
          // Get user info if needed
          let toEmail = config.custom_email;
          let userName = "";
          let userEmail = "";

          if (config.recipient !== "custom" && action.user_id) {
            const { data: profile } = await adminClient
              .from("profiles")
              .select("display_name, user_id")
              .eq("user_id", action.user_id)
              .single();

            // Get email from auth
            const { data: authUser } = await adminClient.auth.admin.getUserById(action.user_id);
            toEmail = authUser?.user?.email;
            userName = profile?.display_name || "";
            userEmail = toEmail || "";
          }

          if (!toEmail) {
            throw new Error("No recipient email found");
          }

          // Call the send-automation-email function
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
              event_type: action.trigger_event,
              // Tracking params
              automation_id: action.automation_id,
              action_id: actionId,
              tracking_user_id: action.user_id,
            }),
          });

          if (!emailRes.ok) {
            const errBody = await emailRes.text();
            throw new Error(`Email send failed: ${errBody}`);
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
            body: JSON.stringify({ event: action.trigger_event, user_id: action.user_id, data: action.payload }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
          } else if (action.user_id) {
            await adminClient.from("notifications").insert({
              user_id: action.user_id,
              type: "automation",
              title: config.title || "Automação",
              message: config.message || "",
            });
          }
        } else if (action.action_type === "add_to_group") {
          if (config.group_id && action.user_id) {
            await adminClient.from("group_members").insert({
              group_id: config.group_id,
              user_id: action.user_id,
            });
          }
        }
      } catch (err: any) {
        status = "failed";
        errorMessage = err.message;
      }

      // Update action status
      await adminClient
        .from("admin_scheduled_actions")
        .update({
          status,
          error_message: errorMessage,
          processed_at: new Date().toISOString(),
        })
        .eq("id", action.id);

      // Log in automation_logs
      await adminClient.from("admin_automation_logs").insert({
        automation_id: action.automation_id,
        trigger_event: action.trigger_event,
        action_type: action.action_type,
        status: status === "completed" ? "success" : "failed",
        error_message: errorMessage,
        payload: action.payload,
        user_id: action.user_id,
      });

      processed++;
    }

    console.log(`Processed ${processed} scheduled actions`);

    return new Response(
      JSON.stringify({ processed }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("process-scheduled-actions error:", err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
