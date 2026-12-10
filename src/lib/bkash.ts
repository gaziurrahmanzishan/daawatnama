/**
 * bKash Tokenized Checkout (PGW). Credentials come only from Vercel environment variables:
 *   BKASH_USERNAME, BKASH_PASSWORD, BKASH_APP_KEY, BKASH_APP_SECRET
 *   BKASH_BASE_URL (optional) — defaults to the sandbox; set the live URL bKash gave you to go live.
 * The server also needs SUPABASE_SERVICE_ROLE_KEY to record a completed payment.
 */
const SANDBOX = "https://tokenized.sandbox.bka.sh/v1.2.0-beta";

export function bkashConfigured() {
  const e = process.env;
  return !!(e.BKASH_USERNAME && e.BKASH_PASSWORD && e.BKASH_APP_KEY && e.BKASH_APP_SECRET && e.SUPABASE_SERVICE_ROLE_KEY);
}
export function bkashMode() {
  const base = process.env.BKASH_BASE_URL || SANDBOX;
  return base.includes("sandbox") ? "sandbox" : "live";
}
const base = () => (process.env.BKASH_BASE_URL || SANDBOX).replace(/\/$/, "");

async function grantToken(): Promise<string> {
  const r = await fetch(`${base()}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", username: process.env.BKASH_USERNAME!, password: process.env.BKASH_PASSWORD! },
    body: JSON.stringify({ app_key: process.env.BKASH_APP_KEY, app_secret: process.env.BKASH_APP_SECRET }),
    cache: "no-store",
  });
  const j = await r.json();
  if (!j.id_token) throw new Error(`bkash_grant: ${j.statusMessage || j.msg || r.status}`);
  return j.id_token;
}

async function call(path: string, body: unknown) {
  const token = await grantToken();
  const r = await fetch(`${base()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: token, "X-APP-Key": process.env.BKASH_APP_KEY! },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return r.json();
}

export async function createPayment(o: { amount: number; invoice: string; payer: string; callbackURL: string }) {
  const j = await call("/tokenized/checkout/create", {
    mode: "0011", payerReference: o.payer.slice(0, 30), callbackURL: o.callbackURL,
    amount: o.amount.toFixed(2), currency: "BDT", intent: "sale", merchantInvoiceNumber: o.invoice.slice(0, 40),
  });
  if (!j.bkashURL || !j.paymentID) throw new Error(`bkash_create: ${j.statusMessage || j.errorMessage || "failed"}`);
  return { url: j.bkashURL as string, paymentID: j.paymentID as string };
}

export async function executePayment(paymentID: string) {
  let j = await call("/tokenized/checkout/execute", { paymentID });
  // If execute timed out or was already done, ask for the payment's status instead.
  if (!j.transactionStatus) j = await call("/tokenized/checkout/payment/status", { paymentID });
  return { ok: j.transactionStatus === "Completed", trxID: j.trxID as string | undefined, amount: Number(j.amount ?? 0), invoice: j.merchantInvoiceNumber as string | undefined, message: j.statusMessage as string | undefined };
}
