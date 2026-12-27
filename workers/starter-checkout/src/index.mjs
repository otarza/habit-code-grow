// POST /starter-10 {email} → creates a new Flitt order for the ₾10 AI Starter → returns the token the page's embedded checkout opens.
// The price lives here, never in the browser. The paid order goes to the normal course webhook (access + welcome email).
const PRODUCTS = {
  "/starter-10": { amount: 1000, productId: "btcp-ai-3m-10", desc: "AI Starter — 31 ვიდეოგაკვეთილი" },
};
const EMAIL_RE = /^[^\s@|]+@[^\s@|]+\.[^\s@|]+$/;
const ORIGIN_RE = /^(https:\/\/(www\.)?bitcamp\.ge|http:\/\/localhost:\d+)$/;

async function sign(params, secret) {
  const text = [secret, ...Object.keys(params).sort().map((k) => params[k]).filter((v) => v !== "" && v != null)].join("|");
  const hash = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function newOrder(product, email, env) {
  const order = {
    order_id: `${product.productId}-${crypto.randomUUID()}`,
    merchant_id: env.MERCHANT_ID,
    order_desc: product.desc,
    product_id: product.productId,
    amount: String(product.amount),
    currency: "GEL",
    lang: "ka",
    lifetime: "86400",
    sender_email: email,
    merchant_data: JSON.stringify({ email }),
    response_url: `${env.REDIRECT_URL}?status=success`,
    server_callback_url: env.WEBHOOK_URL,
  };
  order.signature = await sign(order, env.FLITT_SECRET);
  const res = await fetch("https://pay.flitt.com/api/checkout/token", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ request: order }),
    signal: AbortSignal.timeout(10000),
  });
  const { response } = await res.json();
  if (!response?.token) throw new Error(`Flitt ${response?.error_code}: ${response?.error_message}`);
  return { token: response.token, order_id: order.order_id };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("origin") || "";
    const allowed = ORIGIN_RE.test(origin);
    const headers = { "cache-control": "no-store", vary: "Origin", ...(allowed && { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST" }) };
    const json = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const product = PRODUCTS[new URL(request.url).pathname.replace(/\/+$/, "")];
    if (!product) return json({ error: "not_found" }, 404);
    if (request.method !== "POST") return json({ error: "method" }, 405);
    if (!allowed) return json({ error: "origin" }, 403);
    if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get("cf-connecting-ip") || "?" })).success) return json({ error: "slow_down" }, 429);
    const email = String((await request.json().catch(() => null))?.email || "").trim().toLowerCase();
    if (email.length > 200 || !EMAIL_RE.test(email)) return json({ error: "email" }, 400);
    try {
      return json(await newOrder(product, email, env));
    } catch (err) {
      console.error("ORDER_FAIL", err.message);
      return json({ error: "flitt" }, 502);
    }
  },
};
