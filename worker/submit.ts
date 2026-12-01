/**
 * POST /api/submit — contact-form endpoint (Cloudflare Pages Function).
 *
 * 1. Validates the JSON payload and rejects honeypot hits.
 * 2. Appends a row to a Google Sheet (service-account JWT signed with Web Crypto).
 * 3. Emails the lead to RECIPIENT_EMAIL via the Cloudflare Email Service REST API,
 *    with Reply-To set to the submitter.
 *
 * No Node-only libraries: just fetch + crypto.subtle, so it runs on the edge runtime.
 * All secrets come from `env` (Pages dashboard → Settings → Variables and Secrets).
 */

export interface Env {
  /** Where lead notifications are delivered. */
  RECIPIENT_EMAIL: string;
  /** Sender address on a domain onboarded to Cloudflare Email Service. */
  EMAIL_FROM: string;
  CLOUDFLARE_ACCOUNT_ID: string;
  /** API token with the "Email Sending: Edit" permission. */
  CLOUDFLARE_EMAIL_API_TOKEN: string;
  GOOGLE_SERVICE_ACCOUNT_EMAIL: string;
  /** PKCS#8 private key from the service-account JSON ("-----BEGIN PRIVATE KEY-----..."). */
  GOOGLE_PRIVATE_KEY: string;
  GOOGLE_SHEET_ID: string;
  /** Optional A1 range to append to. Defaults to "Sheet1!A:E". */
  GOOGLE_SHEET_RANGE?: string;
}

interface Lead {
  name: string;
  email: string;
  phone: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof Lead, string>>;

// Keep in sync with the maxLength attributes in src/components/widgets/ContactForm.tsx.
const LIMITS = { name: 100, email: 254, phone: 30, message: 5000 } as const;
const MAX_BODY_CHARS = 16_000;
/** Name of the hidden honeypot input. Real visitors never fill it in. */
const HONEYPOT_FIELD = "website";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

// ---------------------------------------------------------------------------
// Route handlers
// ---------------------------------------------------------------------------

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  // Browsers always send Origin on cross-site POSTs; refuse anything not from this site.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return respond(403, { ok: false, error: "Forbidden." });
  }

  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().includes("application/json")) {
    return respond(415, { ok: false, error: "Expected application/json." });
  }

  const declaredLength = Number(request.headers.get("Content-Length") ?? 0);
  if (declaredLength > MAX_BODY_CHARS) {
    return respond(413, { ok: false, error: "Request too large." });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) {
    return respond(413, { ok: false, error: "Request too large." });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return respond(400, { ok: false, error: "Invalid JSON." });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return respond(400, { ok: false, error: "Invalid payload." });
  }
  const input = body as Record<string, unknown>;

  // Honeypot: bots fill every field. Reject with a deliberately generic error and no side effects.
  if (typeof input[HONEYPOT_FIELD] === "string" && input[HONEYPOT_FIELD].trim() !== "") {
    return respond(400, { ok: false, error: "Invalid submission." });
  }

  const { lead, errors } = validate(input);
  if (!lead) {
    return respond(422, { ok: false, error: "Please check the highlighted fields.", fields: errors });
  }

  const submittedAt = new Date();
  const [sheet, email] = await Promise.allSettled([
    appendToSheet(env, lead, submittedAt),
    sendEmail(env, lead, submittedAt),
  ]);

  if (sheet.status === "rejected") console.error("[submit] Google Sheets append failed:", errorText(sheet.reason));
  if (email.status === "rejected") console.error("[submit] Email notification failed:", errorText(email.reason));

  // The lead is safe as long as at least one channel captured it. Only fail if both did.
  if (sheet.status === "rejected" && email.status === "rejected") {
    return respond(502, { ok: false, error: "We couldn't send your message right now." });
  }
  return respond(200, { ok: true });
};

/** Without this, GET /api/submit would fall through to the SPA's index.html with a 200. */
export const onRequest = async (): Promise<Response> =>
  new Response(JSON.stringify({ ok: false, error: "Method not allowed." }), {
    status: 405,
    headers: { "Content-Type": "application/json", Allow: "POST", "Cache-Control": "no-store" },
  });

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_EXCEPT_WHITESPACE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[\d\s().+\-x#]+$/i;

function validate(input: Record<string, unknown>): { lead?: Lead; errors: FieldErrors } {
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = text(input.name).replace(/\s+/g, " ");
  const email = text(input.email);
  const phone = text(input.phone);
  const message = text(input.message).replace(CONTROL_CHARS_EXCEPT_WHITESPACE, "");

  const errors: FieldErrors = {};

  if (!name) errors.name = "Please enter your name.";
  else if (name.length > LIMITS.name) errors.name = `Name must be ${LIMITS.name} characters or fewer.`;
  else if (CONTROL_CHARS.test(name)) errors.name = "Name contains invalid characters.";

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > LIMITS.email || CONTROL_CHARS.test(email) || !EMAIL_RE.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  // Phone is optional, but if present it must look like a phone number.
  if (phone) {
    const digits = phone.replace(/\D/g, "").length;
    if (phone.length > LIMITS.phone || !PHONE_RE.test(phone) || digits < 7 || digits > 15) {
      errors.phone = "Please enter a valid phone number.";
    }
  }

  if (!message) errors.message = "Please tell us a bit about your project.";
  else if (message.length > LIMITS.message) {
    errors.message = `Message must be ${LIMITS.message} characters or fewer.`;
  }

  return Object.keys(errors).length > 0 ? { errors } : { lead: { name, email, phone, message }, errors };
}

// ---------------------------------------------------------------------------
// Action A — Google Sheets (service-account JWT, RS256 via Web Crypto)
// ---------------------------------------------------------------------------

const encoder = new TextEncoder();

function base64Url(input: string | ArrayBuffer): string {
  const bytes = typeof input === "string" ? encoder.encode(input) : new Uint8Array(input);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Accepts the PEM with real newlines, or with literal "\n" escapes as copied from the JSON key file. */
function pemToDer(pem: string): ArrayBuffer {
  const body = pem
    .trim()
    .replace(/^"|"$/g, "")
    .replace(/\\n/g, "\n")
    .replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const binary = atob(body);
  const der = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) der[i] = binary.charCodeAt(i);
  return der.buffer;
}

// Reused for the lifetime of the isolate; Google tokens last an hour.
let cachedToken: { value: string; expiresAt: number } | null = null;

async function getGoogleAccessToken(env: Env): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt - 60 > now) return cachedToken.value;

  const unsigned = [
    base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" })),
    base64Url(
      JSON.stringify({
        iss: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        scope: GOOGLE_SHEETS_SCOPE,
        aud: GOOGLE_TOKEN_URL,
        iat: now,
        exp: now + 3600,
      }),
    ),
  ].join(".");

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(env.GOOGLE_PRIVATE_KEY),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, encoder.encode(unsigned));

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${base64Url(signature)}`,
    }),
  });
  if (!res.ok) throw new Error(`Google token exchange failed (${res.status}): ${await safeBody(res)}`);

  const { access_token, expires_in } = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: access_token, expiresAt: now + expires_in };
  return access_token;
}

async function appendToSheet(env: Env, lead: Lead, submittedAt: Date): Promise<void> {
  requireEnv(env, ["GOOGLE_SERVICE_ACCOUNT_EMAIL", "GOOGLE_PRIVATE_KEY", "GOOGLE_SHEET_ID"]);

  const range = env.GOOGLE_SHEET_RANGE || "Sheet1!A:E";
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(env.GOOGLE_SHEET_ID)}` +
    `/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
  // RAW (not USER_ENTERED) so a value like "=HYPERLINK(...)" is stored as text, never evaluated.
  const body = JSON.stringify({
    values: [[submittedAt.toISOString(), lead.name, lead.email, lead.phone, lead.message]],
  });

  const send = async () =>
    fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${await getGoogleAccessToken(env)}`, "Content-Type": "application/json" },
      body,
    });

  let res = await send();
  if (res.status === 401) {
    cachedToken = null; // token revoked or expired early; mint a fresh one and retry once
    res = await send();
  }
  if (!res.ok) throw new Error(`Sheets append failed (${res.status}): ${await safeBody(res)}`);
}

// ---------------------------------------------------------------------------
// Action B — Cloudflare Email Service (REST)
// ---------------------------------------------------------------------------

async function sendEmail(env: Env, lead: Lead, submittedAt: Date): Promise<void> {
  requireEnv(env, ["CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_EMAIL_API_TOKEN", "EMAIL_FROM", "RECIPIENT_EMAIL"]);

  const when = submittedAt.toLocaleString("en-US", { timeZone: "America/Los_Angeles", timeZoneName: "short" });
  const phone = lead.phone || "—";

  const textBody = [
    "New website inquiry",
    "",
    `Name:    ${lead.name}`,
    `Email:   ${lead.email}`,
    `Phone:   ${phone}`,
    `Sent:    ${when}`,
    "",
    "Message:",
    lead.message,
  ].join("\n");

  const row = (label: string, valueHtml: string) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#64748b;vertical-align:top;white-space:nowrap">${label}</td>` +
    `<td style="padding:6px 0;color:#0f172a">${valueHtml}</td></tr>`;
  const htmlBody =
    `<div style="font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.6;color:#0f172a">` +
    `<h2 style="margin:0 0 16px;font-size:18px;color:#0f2a44">New website inquiry</h2>` +
    `<table role="presentation" style="border-collapse:collapse">` +
    row("Name", escapeHtml(lead.name)) +
    row("Email", `<a href="mailto:${escapeHtml(lead.email)}">${escapeHtml(lead.email)}</a>`) +
    row("Phone", escapeHtml(phone)) +
    row("Sent", escapeHtml(when)) +
    `</table>` +
    `<h3 style="margin:20px 0 6px;font-size:14px;color:#64748b;text-transform:uppercase;letter-spacing:.08em">Message</h3>` +
    `<div style="white-space:pre-wrap;border-left:3px solid #ffc72c;padding-left:12px">${escapeHtml(lead.message)}</div>` +
    `<p style="margin-top:24px;color:#64748b;font-size:13px">Hit reply to respond to ${escapeHtml(lead.name)} directly.</p>` +
    `</div>`;

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CLOUDFLARE_ACCOUNT_ID)}/email/sending/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CLOUDFLARE_EMAIL_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: env.RECIPIENT_EMAIL,
        reply_to: lead.email,
        subject: `New website inquiry from ${lead.name}`,
        html: htmlBody,
        text: textBody,
      }),
    },
  );

  const result = (await res.json().catch(() => null)) as { success?: boolean; errors?: unknown } | null;
  if (!res.ok || result?.success === false) {
    throw new Error(`Email send failed (${res.status}): ${JSON.stringify(result?.errors ?? null)}`);
  }
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function respond(status: number, payload: Record<string, unknown>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function requireEnv(env: Env, keys: (keyof Env)[]): void {
  const missing = keys.filter((key) => !env[key]);
  if (missing.length > 0) throw new Error(`Missing environment variable(s): ${missing.join(", ")}`);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function safeBody(res: Response): Promise<string> {
  try {
    return (await res.text()).slice(0, 500);
  } catch {
    return "<unreadable body>";
  }
}

function errorText(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason);
}
