import type { APIRoute } from 'astro';

// Rută on-demand (Cloudflare Worker). Stripe o apelează după fiecare plată
// reușită pe un Payment Link; scriem cumpărătorul într-un tab din Google Sheet
// („ateliere-online"), prin același webhook Apps Script ca restul formularelor.
// STRIPE_WEBHOOK_SECRET și SHEETS_WEBHOOK_URL sunt secrete în Cloudflare.
// Duplicatele (Stripe retrimite evenimente) le respinge Apps Script după „Sesiune".
export const prerender = false;

interface Env {
  STRIPE_WEBHOOK_SECRET?: string;
  SHEETS_WEBHOOK_URL?: string;
}

function readEnv(locals: App.Locals, name: keyof Env): string | undefined {
  const runtimeEnv = (locals as { runtime?: { env?: Env } })?.runtime?.env;
  return runtimeEnv?.[name] ?? (typeof process !== 'undefined' ? process.env?.[name] : undefined);
}

const text = (body: string, status: number) => new Response(body, { status });

const timingSafeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// Verifică semnătura Stripe (HMAC-SHA256 peste „timestamp.corp"), cu toleranță de 5 minute.
async function verifySignature(body: string, header: string, secret: string): Promise<boolean> {
  const items = header.split(',').map((p) => p.trim().split('='));
  const t = items.find(([k]) => k === 't')?.[1];
  const signatures = items.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${body}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return signatures.some((s) => timingSafeEqual(s, hex));
}

interface StripeSession {
  id: string;
  payment_status?: string;
  client_reference_id?: string | null;
  amount_total?: number | null;
  currency?: string | null;
  livemode?: boolean;
  customer_details?: { email?: string | null; name?: string | null; phone?: string | null } | null;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const secret = readEnv(locals, 'STRIPE_WEBHOOK_SECRET');
  const sheetsUrl = readEnv(locals, 'SHEETS_WEBHOOK_URL');
  if (!secret || !sheetsUrl) return text('not_configured', 503);

  const body = await request.text();
  const signature = request.headers.get('stripe-signature') ?? '';
  if (!(await verifySignature(body, signature, secret))) return text('invalid_signature', 400);

  let event: { type?: string; data?: { object?: StripeSession } };
  try {
    event = JSON.parse(body);
  } catch {
    return text('bad_request', 400);
  }

  const paidTypes = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
  const session = event.data?.object;
  if (!event.type || !paidTypes.includes(event.type) || !session) return text('ignored', 200);
  if (session.payment_status !== 'paid') return text('not_paid', 200);

  const fullName = (session.customer_details?.name ?? '').trim();
  const [firstName, ...rest] = fullName.split(/\s+/);

  try {
    const res = await fetch(sheetsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'ateliere-online',
        fields: {
          Email: (session.customer_details?.email ?? '').trim(),
          'First Name': firstName ?? '',
          'Last Name': rest.join(' '),
          Telefon: (session.customer_details?.phone ?? '').trim(),
          Atelier: session.client_reference_id ?? '',
          Suma: session.amount_total != null ? String(session.amount_total / 100) : '',
          Moneda: (session.currency ?? '').toUpperCase(),
          Mod: session.livemode ? 'live' : 'test',
          Sesiune: session.id,
        },
        receivedAt: new Date().toISOString(),
      }),
    });
    // Eșec la Sheet => 500, ca Stripe să retrimită (Apps Script ignoră duplicatele).
    if (!res.ok) return text('sheet_error', 500);
  } catch {
    return text('sheet_error', 500);
  }

  return text('ok', 200);
};
