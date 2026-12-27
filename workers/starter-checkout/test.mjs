// Runs against Flitt's public test merchant: node test.mjs
import assert from "node:assert/strict"; import worker from "./src/index.mjs";
const env = { MERCHANT_ID: "1549901", FLITT_SECRET: "test", WEBHOOK_URL: "https://example.com/hook", REDIRECT_URL: "https://example.com/back" };
const hit = (body, { path = "/starter-10", origin = "https://www.bitcamp.ge", method = "POST", e = env } = {}) =>
  worker.fetch(new Request("https://pay.bitcamp.ge" + path, { method, headers: { origin, "content-type": "application/json" }, body: method === "POST" ? JSON.stringify(body) : undefined }), e);
const ok = await hit({ email: " Test@Example.com ", amount: 1 }); assert.equal(ok.status, 200);
const a = await ok.json(), b = await (await hit({ email: "test@example.com" })).json();
assert.match(a.token, /^[0-9a-f]{40}$/); assert.notEqual(a.token, b.token);
assert.equal((await hit({ email: "nope" })).status, 400);
assert.equal((await hit({ email: "a@b.co" }, { origin: "https://evil.example" })).status, 403);
assert.equal((await hit({}, { path: "/x" })).status, 404); assert.equal((await hit({}, { method: "GET" })).status, 405);
assert.equal((await hit({ email: "a@b.co" }, { e: { ...env, FLITT_SECRET: "wrong" } })).status, 502);
// What Flitt stored for the order: price, product and email must be what the course webhook reads.
const { createHash } = await import("node:crypto");
const q = { order_id: a.order_id, merchant_id: "1549901" }; q.signature = createHash("sha1").update(`test|1549901|${a.order_id}`).digest("hex");
const s = (await (await fetch("https://pay.flitt.com/api/status/order_id", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ request: q }) })).json()).response;
console.log("stored:", s.order_status, s.amount, s.currency, s.product_id, s.sender_email, s.merchant_data);
console.log("all passed", a.token);
