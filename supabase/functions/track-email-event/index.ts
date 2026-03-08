import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// 1x1 transparent GIF
const TRANSPARENT_GIF = new Uint8Array([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00,
  0x80, 0x00, 0x00, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0x21,
  0xf9, 0x04, 0x01, 0x00, 0x00, 0x00, 0x00, 0x2c, 0x00, 0x00,
  0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44,
  0x01, 0x00, 0x3b,
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const type = url.searchParams.get("t"); // "open" or "click"
  const eventId = url.searchParams.get("eid");
  const automationId = url.searchParams.get("aid");
  const actionId = url.searchParams.get("actid");
  const userId = url.searchParams.get("uid");
  const redirectUrl = url.searchParams.get("url");

  // Log event asynchronously (don't block response)
  const logEvent = async () => {
    try {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, serviceRoleKey);

      let eventType = "";
      const metadata: Record<string, any> = {};

      if (type === "open") {
        eventType = "EMAIL_OPENED";
      } else if (type === "click") {
        eventType = "EMAIL_CLICKED";
        if (redirectUrl) metadata.url = redirectUrl;
      } else {
        return;
      }

      // Deduplicate opens: only register first open per event_id
      if (type === "open" && eventId) {
        const { data: existing } = await supabase
          .from("admin_email_events")
          .select("id")
          .eq("email_message_id", eventId)
          .eq("event_type", "EMAIL_OPENED")
          .limit(1);

        if (existing && existing.length > 0) return;
      }

      await supabase.from("admin_email_events").insert({
        user_id: userId || null,
        automation_id: automationId || null,
        action_id: actionId || null,
        email_message_id: eventId || null,
        event_type: eventType,
        metadata,
      });
    } catch (err) {
      console.error("track-email-event log error:", err);
    }
  };

  // Fire and forget for open pixel
  if (type === "open") {
    // Don't await - respond immediately with pixel
    logEvent();
    return new Response(TRANSPARENT_GIF, {
      status: 200,
      headers: {
        "Content-Type": "image/gif",
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
      },
    });
  }

  if (type === "click") {
    // Log event then redirect
    await logEvent();
    const destination = redirectUrl || "https://teiakalikula.lovable.app";
    return new Response(null, {
      status: 302,
      headers: {
        Location: destination,
        "Cache-Control": "no-store",
      },
    });
  }

  // POST endpoint for bounce/unsubscribe events
  if (req.method === "POST") {
    try {
      const body = await req.json();
      const { event_type, user_id: bodyUserId, automation_id: bodyAid, action_id: bodyActId, email_id, metadata: bodyMeta } = body;

      if (!event_type) {
        return new Response(JSON.stringify({ error: "event_type required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, serviceRoleKey);

      await supabase.from("admin_email_events").insert({
        user_id: bodyUserId || null,
        automation_id: bodyAid || null,
        action_id: bodyActId || null,
        email_message_id: email_id || null,
        event_type,
        metadata: bodyMeta || {},
      });

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }

  return new Response("Not found", { status: 404 });
});
