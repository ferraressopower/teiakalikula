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

    // ---- GET: Return list of users with emails ----
    if (req.method === "GET") {
      // Fetch all users from auth using admin API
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

      // Fetch profiles for display names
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
    // users: Array<{ user_id: string; email: string; display_name: string }>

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

    // Fetch send_email action
    const { data: actions } = await supabase
      .from("admin_automation_actions")
      .select("*")
      .eq("automation_id", automation_id)
      .eq("action_type", "send_email")
      .order("execution_order", { ascending: true })
      .limit(1);

    if (!actions || actions.length === 0) {
      return new Response(
        JSON.stringify({ error: "No send_email action found for this automation" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const emailAction = actions[0];
    const config = emailAction.config as { subject?: string; body?: string };

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    // Process each user with rate limiting (600ms delay)
    for (const u of users) {
      try {
        const response = await fetch(`${supabaseUrl}/functions/v1/send-automation-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${supabaseServiceKey}`,
          },
          body: JSON.stringify({
            to: u.email,
            subject: config.subject || "Sem assunto",
            body: config.body || "",
            user_name: u.display_name || "Usuário",
            user_email: u.email,
            event_type: "broadcast",
          }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          sent++;
          // Log success
          await supabase.from("admin_automation_logs").insert({
            automation_id,
            automation_name: automation.name,
            trigger_event: "broadcast",
            action_type: "send_email",
            status: "success",
            user_id: u.user_id,
            payload: { to: u.email },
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
            payload: { to: u.email },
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
          payload: { to: u.email },
        });
      }

      // Rate limiting: wait 600ms between sends
      if (users.indexOf(u) < users.length - 1) {
        await delay(600);
      }
    }

    console.log(`[broadcast] Done: ${sent} sent, ${failed} failed out of ${users.length}`);

    return new Response(
      JSON.stringify({ sent, failed, total: users.length, errors: errors.slice(0, 10) }),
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
