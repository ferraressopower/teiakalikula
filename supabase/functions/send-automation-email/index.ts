import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.0.0";
import nodemailer from "npm:nodemailer@6";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface EmailConfig {
  provider?: "resend" | "smtp";
  from_email?: string;
  from_name?: string;
  smtp_host?: string;
  smtp_port?: number;
  smtp_user?: string;
  smtp_pass?: string;
  smtp_secure?: boolean;
}

// ---- Tracking injection helpers ----

function generateEventId(): string {
  return crypto.randomUUID();
}

function injectTrackingPixel(html: string, trackerBaseUrl: string, eventId: string, automationId: string | null, actionId: string | null, userId: string | null): string {
  const params = new URLSearchParams({ t: "open", eid: eventId });
  if (automationId) params.set("aid", automationId);
  if (actionId) params.set("actid", actionId);
  if (userId) params.set("uid", userId);

  const pixelTag = `<img src="${trackerBaseUrl}?${params.toString()}" width="1" height="1" alt="" style="display:none;width:1px;height:1px;border:0;" />`;

  // Insert before </body> if present, otherwise append
  if (html.includes("</body>")) {
    return html.replace("</body>", `${pixelTag}</body>`);
  }
  return html + pixelTag;
}

function rewriteLinks(html: string, trackerBaseUrl: string, eventId: string, automationId: string | null, actionId: string | null, userId: string | null): string {
  // Match href="..." in anchor tags, skip mailto: and # links
  return html.replace(/href="(https?:\/\/[^"]*)"/gi, (_match, originalUrl) => {
    const params = new URLSearchParams({
      t: "click",
      eid: eventId,
      url: originalUrl,
    });
    if (automationId) params.set("aid", automationId);
    if (actionId) params.set("actid", actionId);
    if (userId) params.set("uid", userId);

    return `href="${trackerBaseUrl}?${params.toString()}"`;
  });
}

// ---- HTML template wrapper ----

function wrapInTemplate(bodyHtml: string, fromName: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
          <tr>
            <td style="padding:32px 40px 16px 40px;border-bottom:1px solid #e4e4e7;">
              <p style="margin:0;font-size:18px;font-weight:700;color:#1a1a1a;">${fromName}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 40px 40px 40px;font-size:16px;line-height:1.6;color:#1a1a1a;">
              ${bodyHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ---- Email sending helpers (unchanged logic) ----

async function sendViaResend(
  resendApiKey: string,
  from: string,
  to: string,
  subject: string,
  html: string
): Promise<{ success: boolean; id?: string; fallback?: boolean; error?: string }> {
  const resend = new Resend(resendApiKey);

  const { data, error } = await resend.emails.send({
    from,
    to: [to],
    subject,
    html,
  });

  if (error) {
    console.error("[Resend] Error:", error);
    const statusCode = (error as any).statusCode;

    if (statusCode === 403 && !from.includes("onboarding@resend.dev")) {
      const fromName = from.split("<")[0].trim();
      console.warn(`[Resend] Domain not verified, retrying with sandbox`);
      const { data: fbData, error: fbError } = await resend.emails.send({
        from: `${fromName} <onboarding@resend.dev>`,
        to: [to],
        subject,
        html,
      });

      if (fbError) {
        return { success: false, error: fbError.message };
      }
      return { success: true, id: fbData?.id, fallback: true };
    }

    return { success: false, error: error.message };
  }

  return { success: true, id: data?.id };
}

async function sendViaSmtp(
  config: EmailConfig,
  from: string,
  to: string,
  subject: string,
  html: string
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!config.smtp_host || !config.smtp_user || !config.smtp_pass) {
    return { success: false, error: "SMTP configuration incomplete (missing host, user, or password)" };
  }

  const transporter = nodemailer.createTransport({
    host: config.smtp_host,
    port: config.smtp_port || 587,
    secure: config.smtp_secure || false,
    auth: {
      user: config.smtp_user,
      pass: config.smtp_pass,
    },
  });

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    html,
  });

  console.log(`[SMTP] Message sent: ${info.messageId}`);
  return { success: true, id: info.messageId };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    const {
      to, subject, body, user_name, user_email, event_type,
      // New optional tracking params
      automation_id, action_id, tracking_user_id,
    } = await req.json();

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

    // Convert newlines to HTML <br> tags
    htmlBody = htmlBody.replace(/\n/g, "<br>");

    // ---- Tracking injection ----
    const eventId = generateEventId();
    const trackerBaseUrl = `${supabaseUrl}/functions/v1/track-email-event`;

    // Inject tracking pixel and rewrite links
    htmlBody = injectTrackingPixel(htmlBody, trackerBaseUrl, eventId, automation_id || null, action_id || null, tracking_user_id || null);
    htmlBody = rewriteLinks(htmlBody, trackerBaseUrl, eventId, automation_id || null, action_id || null, tracking_user_id || null);


    // Register EMAIL_SENT event
    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        await supabase.from("admin_email_events").insert({
          user_id: tracking_user_id || null,
          automation_id: automation_id || null,
          action_id: action_id || null,
          email_message_id: eventId,
          event_type: "EMAIL_SENT",
          metadata: { to, subject },
        });
      } catch (trackErr) {
        console.warn("Failed to log EMAIL_SENT event:", trackErr);
      }
    }

    // Fetch email config from platform_settings
    let config: EmailConfig = { provider: "resend" };
    let fromEmail = Deno.env.get("AUTOMATION_FROM_EMAIL") || "onboarding@resend.dev";
    let fromName = Deno.env.get("AUTOMATION_FROM_NAME") || "Teia Kali Kula";

    try {
      if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { data } = await supabase
          .from("platform_settings")
          .select("value")
          .eq("key", "automation_email")
          .single();

        if (data?.value) {
          const dbConfig = data.value as EmailConfig;
          if (dbConfig.from_email) fromEmail = dbConfig.from_email;
          if (dbConfig.from_name) fromName = dbConfig.from_name;
          if (dbConfig.provider) config = dbConfig;
        }
      }
    } catch (dbErr) {
      console.warn("Could not fetch email settings from DB, using defaults:", dbErr);
    }

    const provider = config.provider || "resend";
    const fromString = `${fromName} <${fromEmail}>`;
    console.log(`[send-automation-email] Provider: ${provider} | From: ${fromString} | To: ${to}`);

    // Wrap in styled HTML template
    htmlBody = wrapInTemplate(htmlBody, fromName);

    let result: { success: boolean; id?: string; fallback?: boolean; error?: string };
    let providerUsed = provider;
    let usedFallback = false;

    // Primary provider attempt
    if (provider === "smtp") {
      try {
        result = await sendViaSmtp(config, fromString, to, subject, htmlBody);
      } catch (smtpErr: any) {
        console.error("[SMTP] Failed:", smtpErr.message);
        result = { success: false, error: smtpErr.message };
      }

      if (!result.success && resendApiKey) {
        console.warn("[Fallback] SMTP failed, trying Resend...");
        try {
          result = await sendViaResend(resendApiKey, fromString, to, subject, htmlBody);
          providerUsed = "resend";
          usedFallback = true;
        } catch (resendErr: any) {
          console.error("[Fallback Resend] Also failed:", resendErr.message);
          return new Response(
            JSON.stringify({ error: `SMTP failed: ${result.error}. Resend fallback also failed: ${resendErr.message}` }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    } else {
      if (!resendApiKey) {
        return new Response(
          JSON.stringify({ error: "RESEND_API_KEY not configured" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      try {
        result = await sendViaResend(resendApiKey, fromString, to, subject, htmlBody);
      } catch (resendErr: any) {
        console.error("[Resend] Failed:", resendErr.message);
        result = { success: false, error: resendErr.message };
      }

      if (!result.success && config.smtp_host && config.smtp_user && config.smtp_pass) {
        console.warn("[Fallback] Resend failed, trying SMTP...");
        try {
          result = await sendViaSmtp(config, fromString, to, subject, htmlBody);
          providerUsed = "smtp";
          usedFallback = true;
        } catch (smtpErr: any) {
          console.error("[Fallback SMTP] Also failed:", smtpErr.message);
          return new Response(
            JSON.stringify({ error: `Resend failed: ${result.error}. SMTP fallback also failed: ${smtpErr.message}` }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    if (!result.success) {
      // Log bounce/failure event
      if (supabaseUrl && supabaseKey) {
        try {
          const supabase = createClient(supabaseUrl, supabaseKey);
          await supabase.from("admin_email_events").insert({
            user_id: tracking_user_id || null,
            automation_id: automation_id || null,
            action_id: action_id || null,
            email_message_id: eventId,
            event_type: "EMAIL_BOUNCED",
            metadata: { error: result.error, to },
          });
        } catch {}
      }

      return new Response(
        JSON.stringify({ error: result.error }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        id: result.id,
        provider_used: providerUsed,
        fallback: usedFallback || result.fallback || false,
        tracking_event_id: eventId,
      }),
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
