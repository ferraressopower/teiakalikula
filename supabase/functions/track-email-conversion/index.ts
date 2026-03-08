import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ATTRIBUTION_WINDOW_DAYS = 7;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate the caller
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } =
      await supabaseAuth.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { user_id, conversion_type, conversion_value, metadata } =
      await req.json();

    const userId = user_id || claimsData.claims.sub;

    if (!userId || !conversion_type) {
      return new Response(
        JSON.stringify({ error: "user_id and conversion_type are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Service role client for DB operations
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Look up most recent EMAIL_CLICKED within attribution window
    const windowStart = new Date();
    windowStart.setDate(windowStart.getDate() - ATTRIBUTION_WINDOW_DAYS);

    const { data: lastClick } = await supabase
      .from("admin_email_events")
      .select("id, automation_id, action_id, email_message_id")
      .eq("user_id", userId)
      .eq("event_type", "EMAIL_CLICKED")
      .gte("created_at", windowStart.toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    // Insert conversion with or without attribution
    const conversionRecord: Record<string, unknown> = {
      user_id: userId,
      conversion_type,
      conversion_value: conversion_value ?? 0,
      metadata: metadata ?? {},
    };

    if (lastClick) {
      conversionRecord.automation_id = lastClick.automation_id;
      conversionRecord.action_id = lastClick.action_id;
      conversionRecord.email_id = lastClick.email_message_id;
    }

    const { error: insertError } = await supabase
      .from("admin_email_conversions")
      .insert(conversionRecord);

    if (insertError) {
      console.error("Error inserting conversion:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to record conversion" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        attributed: !!lastClick,
        automation_id: lastClick?.automation_id ?? null,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("track-email-conversion error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
