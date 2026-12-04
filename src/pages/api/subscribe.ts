import type { APIRoute } from 'astro';

// Rută on-demand (rulează în Cloudflare Worker, nu e prerenderată).
// Primește un email de la formularele de newsletter și îl scrie în tabul
// „newsletter" din Google Sheet-ul Alexandrei, prin același Apps Script ca
// formularele de cereri (SHEETS_WEBHOOK_URL e secret Cloudflare, nu în cod).
// shortcut: lista e în Sheet, iar duplicatele se curăță manual (Date > Elimină
// duplicatele) — când vine un serviciu de newsletter, îl legăm aici.
export const prerender = false;

interface Env {
  SHEETS_WEBHOOK_URL?: string;
}

function readEnv(locals: App.Locals, name: keyof Env): string | undefined {
  const runtimeEnv = (locals as { runtime?: { env?: Env } })?.runtime?.env;
  return runtimeEnv?.[name] ?? (typeof process !== 'undefined' ? process.env?.[name] : undefined);
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request, locals }) => {
  const webhookUrl = readEnv(locals, 'SHEETS_WEBHOOK_URL');

  let email = '';
  try {
    const contentType = request.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const body = (await request.json()) as { email?: string };
      email = (body.email ?? '').trim();
    } else {
      const form = await request.formData();
      email = String(form.get('email') ?? '').trim();
    }
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  if (!EMAIL_RE.test(email)) {
    return json({ ok: false, error: 'invalid_email' }, 422);
  }

  if (!webhookUrl) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  // Pagina de pe care s-a abonat (doar calea, fără domeniu) — ca să știm de unde vin.
  let pagina = '';
  try {
    pagina = new URL(request.headers.get('referer') ?? '').pathname;
  } catch {
    // fără referer — lăsăm gol
  }

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'newsletter',
        fields: { email: email.slice(0, 254), pagina, sursa: 'site' },
        receivedAt: new Date().toISOString(),
      }),
    });
    if (!res.ok) return json({ ok: false, error: 'provider_error' }, 502);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'network_error' }, 502);
  }
};
