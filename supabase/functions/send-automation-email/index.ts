import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.0.0";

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
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }

    // Log API key prefix for debugging (safe - only first 8 chars)
    console.log(`[send-automation-email] API Key prefix: ${resendApiKey.substring(0, 8)}...`);

    const resend = new Resend(resendApiKey);
    const { to, subject, body, user_name, user_email, event_type } = await req.json();

    if (!to || !subject || !body) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: to, subject, body" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Replace dynamic variables
    let htmlBody = body
      .replace(/\{\{user_name\}\}/g, user_name || "Usuário")
      .replace(/\{\{user_email\}\}/g, user_email || to)
      .replace(/\{\{event_type\}\}/g, event_type || "");

    // Convert newlines to HTML <br> tags so line breaks are preserved in email
    htmlBody = htmlBody.replace(/\n/g, "<br>");

    // Try to fetch sender config from platform_settings
    let fromEmail = Deno.env.get("AUTOMATION_FROM_EMAIL") || "onboarding@resend.dev";
    let fromName = Deno.env.get("AUTOMATION_FROM_NAME") || "Teia Kali Kula";

    try {
      const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
      if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { data } = await supabase
          .from("platform_settings")
          .select("value")
          .eq("key", "automation_email")
          .single();

        if (data?.value) {
          const config = data.value as { from_email?: string; from_name?: string };
          if (config.from_email) fromEmail = config.from_email;
          if (config.from_name) fromName = config.from_name;
        }
      }
    } catch (dbErr) {
      console.warn("Could not fetch email settings from DB, using defaults:", dbErr);
    }

    console.log(`[send-automation-email] Sending from: ${fromName} <${fromEmail}> to: ${to}`);

    // First attempt with configured sender
    const { data, error } = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: [to],
      subject,
      html: htmlBody,
    });

    if (error) {
      console.error("Resend error:", error);

      // If domain not verified (403), retry with sandbox fallback
      const statusCode = (error as any).statusCode;
      if (statusCode === 403 && fromEmail !== "onboarding@resend.dev") {
        console.warn(`Domain not verified for ${fromEmail}, retrying with onboarding@resend.dev (sandbox mode)`);
        const { data: fallbackData, error: fallbackError } = await resend.emails.send({
          from: `${fromName} <onboarding@resend.dev>`,
          to: [to],
          subject,
          html: htmlBody,
        });

        if (fallbackError) {
          console.error("Fallback resend error:", fallbackError);
          return new Response(
            JSON.stringify({ error: fallbackError.message, fallback: true }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, id: fallbackData?.id, fallback: true }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, id: data?.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("send-automation-email error:", err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
