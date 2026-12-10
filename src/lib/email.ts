// Sends email through Resend (resend.com). Needs RESEND_API_KEY, and the sending
// domain verified in Resend. EMAIL_FROM sets the sender; the default uses the
// mail.latefounders.com subdomain. Without a key, nothing is sent and callers
// get { sent: false } so the app keeps working.

const FROM = process.env.EMAIL_FROM || "The Late Founders Entrepreneurial Academy <portal@mail.latefounders.com>";

export function emailConfigured(): boolean {
  return !!process.env.RESEND_API_KEY;
}

export async function sendEmail(to: string, subject: string, text: string, html: string): Promise<{ sent: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, error: "Email isn't set up yet." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject, text, html }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      console.error("email: resend refused", res.status, body.message);
      return { sent: false, error: body.message || `Resend answered ${res.status}` };
    }
    return { sent: true };
  } catch (e) {
    console.error("email: send failed", e);
    return { sent: false, error: "The email service didn't answer." };
  }
}

export type Outgoing = { to: string; subject: string; text: string; html: string; headers?: Record<string, string> };

// Many emails at once (Resend's batch endpoint, up to 100 per call). Returns how many were accepted.
export async function sendBatch(messages: Outgoing[]): Promise<number> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !messages.length) return 0;
  let sent = 0;
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100).map((m) => ({ from: FROM, to: [m.to], subject: m.subject, text: m.text, html: m.html, ...(m.headers ? { headers: m.headers } : {}) }));
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify(chunk),
        signal: AbortSignal.timeout(30000),
      });
      if (res.ok) sent += chunk.length;
      else console.error("email: batch refused", res.status, (await res.text()).slice(0, 300));
    } catch (e) {
      console.error("email: batch failed", e);
    }
  }
  return sent;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One simple branded layout for every email: a heading, paragraphs, one button.
export function layout(heading: string, paragraphs: string[], button?: { label: string; url: string }, footer?: string, unsubscribe?: string): string {
  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Montserrat,Arial,sans-serif;color:#0b0b0d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td style="padding:8px 28px 14px;color:#0b0b0d;font-weight:800;letter-spacing:2px;font-size:13px;border-bottom:3px solid #73fed2">THE LATE FOUNDERS ENTREPRENEURIAL ACADEMY</td></tr>
<tr><td style="padding:28px">
<h1 style="font-size:22px;margin:0 0 16px">${esc(heading)}</h1>
${paragraphs.map((p) => `<p style="font-size:15px;line-height:1.6;margin:0 0 14px">${esc(p)}</p>`).join("")}
${button ? `<p style="margin:24px 0"><a href="${esc(button.url)}" style="background:#73fed2;color:#0b0b0d;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;display:inline-block">${esc(button.label)}</a></p><p style="font-size:12px;color:#5c6169;margin:0">Or paste this into your browser: ${esc(button.url)}</p>` : ""}
</td></tr>
<tr><td style="padding:16px 28px 24px;font-size:12px;color:#5c6169">${esc(footer ?? "You're getting this because you have a Late Founders Entrepreneurial Academy account.")}${unsubscribe ? ` <a href="${esc(unsubscribe)}" style="color:#5c6169">Unsubscribe</a>` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

export function plain(heading: string, paragraphs: string[], button?: { label: string; url: string }): string {
  return [heading, "", ...paragraphs.flatMap((p) => [p, ""]), ...(button ? [`${button.label}: ${button.url}`] : [])].join("\n");
}
