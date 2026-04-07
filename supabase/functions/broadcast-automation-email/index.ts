import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify caller is admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check admin role
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ---- GET: Return list of users with emails or resolve specific user_ids ----
    if (req.method === "GET") {
      const url = new URL(req.url);
      const action = url.searchParams.get("action");

      // Resolve emails for specific user_ids
      if (action === "resolve-emails") {
        const idsParam = url.searchParams.get("user_ids") || "";
        const userIds = idsParam.split(",").filter(Boolean);
        if (userIds.length === 0) {
          return new Response(JSON.stringify({ emailMap: {} }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const allUsers: any[] = [];
        let page = 1;
        const perPage = 1000;
        while (true) {
          const { data: { users: batch }, error: listErr } = await supabase.auth.admin.listUsers({ page, perPage });
          if (listErr) throw listErr;
          if (!batch || batch.length === 0) break;
          allUsers.push(...batch);
          if (batch.length < perPage) break;
          page++;
        }

        const emailMap: Record<string, string> = {};
        const idsSet = new Set(userIds);
        allUsers.forEach((u: any) => {
          if (idsSet.has(u.id) && u.email) {
            emailMap[u.id] = u.email;
          }
        });

        return new Response(JSON.stringify({ emailMap }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Default: return full user list
      const allUsers: any[] = [];
      let page = 1;
      const perPage = 1000;
      while (true) {
        const { data: { users: batch }, error: listErr } = await supabase.auth.admin.listUsers({ page, perPage });
        if (listErr) throw listErr;
        if (!batch || batch.length === 0) break;
        allUsers.push(...batch);
        if (batch.length < perPage) break;
        page++;
      }

      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name");

      const nameMap = new Map<string, string>();
      (profiles || []).forEach((p: any) => {
        if (p.display_name) nameMap.set(p.user_id, p.display_name);
      });

      const result = allUsers
        .filter((u: any) => u.email)
        .map((u: any) => ({
          user_id: u.id,
          email: u.email,
          display_name: nameMap.get(u.id) || u.email,
        }));

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ---- POST: Broadcast emails ----
    const { automation_id, users } = await req.json();

    if (!automation_id || !users || !Array.isArray(users) || users.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing automation_id or users array" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch automation
    const { data: automation, error: autoErr } = await supabase
      .from("admin_automations")
      .select("*")
      .eq("id", automation_id)
      .single();

    if (autoErr || !automation) {
      return new Response(
        JSON.stringify({ error: "Automation not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch ALL actions for this automation (ordered by execution_order)
    const { data: allActions } = await supabase
      .from("admin_automation_actions")
      .select("*")
      .eq("automation_id", automation_id)
      .order("execution_order", { ascending: true });

    if (!allActions || allActions.length === 0) {
      return new Response(
        JSON.stringify({ error: "No actions found for this automation" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Separate: first action (immediate) vs subsequent actions (scheduled)
    const firstAction = allActions[0];
    const subsequentActions = allActions.slice(1);
    const firstConfig = firstAction.config as { subject?: string; body?: string; delay_minutes?: number };

    let sent = 0;
    let failed = 0;
    let scheduled = 0;
    const errors: string[] = [];

    // Process each user
    for (const u of users) {
      // 1. Send the first action immediately (if it's send_email)
      if (firstAction.action_type === "send_email") {
        try {
          const response = await fetch(`${supabaseUrl}/functions/v1/send-automation-email`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${supabaseServiceKey}`,
            },
            body: JSON.stringify({
              to: u.email,
              subject: firstConfig.subject || "Sem assunto",
              body: firstConfig.body || "",
              user_name: u.display_name || "Usuário",
              user_email: u.email,
              event_type: "broadcast",
              // Tracking params
              automation_id: automation_id,
              action_id: firstAction.id,
              tracking_user_id: u.user_id,
            }),
          });

          const result = await response.json();

          if (response.ok && result.success) {
            sent++;
            await supabase.from("admin_automation_logs").insert({
              automation_id,
              automation_name: automation.name,
              trigger_event: "broadcast",
              action_type: "send_email",
              status: "success",
              user_id: u.user_id,
              payload: { to: u.email, action_order: 0 },
            });
          } else {
            failed++;
            const errMsg = result.error || "Unknown error";
            errors.push(`${u.email}: ${errMsg}`);
            await supabase.from("admin_automation_logs").insert({
              automation_id,
              automation_name: automation.name,
              trigger_event: "broadcast",
              action_type: "send_email",
              status: "failed",
              user_id: u.user_id,
              error_message: errMsg,
              payload: { to: u.email, action_order: 0 },
            });
          }
        } catch (err: any) {
          failed++;
          errors.push(`${u.email}: ${err.message}`);
          await supabase.from("admin_automation_logs").insert({
            automation_id,
            automation_name: automation.name,
            trigger_event: "broadcast",
            action_type: "send_email",
            status: "failed",
            user_id: u.user_id,
            error_message: err.message,
            payload: { to: u.email, action_order: 0 },
          });
        }
      }

      // 2. Schedule subsequent actions into admin_scheduled_actions
      let cumulativeDelay = 0;
      const firstActionDelay = firstConfig.delay_minutes || 0;
      cumulativeDelay += firstActionDelay;

      for (let i = 0; i < subsequentActions.length; i++) {
        const action = subsequentActions[i];
        const actionConfig = action.config as Record<string, any>;
        const delayMinutes = actionConfig.delay_minutes || 5;
        cumulativeDelay += delayMinutes;

        const scheduledFor = new Date(Date.now() + cumulativeDelay * 60 * 1000).toISOString();

        try {
          await supabase.from("admin_scheduled_actions").insert({
            automation_id,
            action_type: action.action_type,
            action_config: actionConfig,
            trigger_event: "broadcast",
            user_id: u.user_id,
            scheduled_for: scheduledFor,
            status: "pending",
            payload: { broadcast: true, user_email: u.email, user_name: u.display_name, _action_id: action.id },
          });

          await supabase.from("admin_automation_logs").insert({
            automation_id,
            automation_name: automation.name,
            trigger_event: "broadcast",
            action_type: action.action_type,
            status: "pending",
            user_id: u.user_id,
            error_message: `Agendado para ${scheduledFor}`,
            payload: { to: u.email, action_order: i + 1, scheduled_for: scheduledFor },
          });

          scheduled++;
        } catch (schedErr: any) {
          console.error(`[broadcast] Failed to schedule action ${i + 1} for ${u.email}:`, schedErr);
        }
      }

      // Rate limiting: wait 600ms between users
      if (users.indexOf(u) < users.length - 1) {
        await delay(600);
      }
    }

    console.log(`[broadcast] Done: ${sent} sent, ${failed} failed, ${scheduled} scheduled out of ${users.length} users`);

    return new Response(
      JSON.stringify({ sent, failed, scheduled, total: users.length, errors: errors.slice(0, 10) }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("[broadcast] Error:", err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
