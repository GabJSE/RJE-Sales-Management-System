import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import http from "node:http";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import handler, { resolveRequestUrl } from "../../api/index.js";
import User from "../models/User.js";
import Shop from "../models/TikTokShop.js";
import { encryptToken } from "../config/tiktok.js";
import { refreshAccessToken } from "../services/tiktokOAuthService.js";

let mongo, server, base, admin;
const origin = "https://preview.example.test";
before(async () => {
  Object.assign(process.env, {
    NODE_ENV: "production", JWT_SECRET: "isolated-deployment-test-secret-with-32-characters", JWT_EXPIRES_IN: "1h", APP_ORIGIN: origin, CORS_ORIGINS: origin,
    TIKTOK_APP_KEY: "fixture-app", TIKTOK_APP_SECRET: "fixture-secret", TIKTOK_SERVICE_ID: "fixture-service", TIKTOK_TOKEN_ENCRYPTION_KEY: "a".repeat(64),
    TIKTOK_REDIRECT_URI: `${origin}/api/tiktok/callback`, TIKTOK_FRONTEND_REDIRECT_URI: `${origin}/settings/tiktok`,
  });
  mongo = await MongoMemoryServer.create({ binary: { downloadDir: fileURLToPath(new URL("../node_modules/.cache/mongodb-memory-server", import.meta.url)) } });
  process.env.MONGODB_URI = mongo.getUri("deployment_test");
  await mongoose.connect(process.env.MONGODB_URI);
  admin = await User.create({ username: "admin", name: "Test Admin", email: "admin@example.test", role: "admin", password: await bcrypt.hash("test passphrase", 4) });
  await User.create({ username: "staff", name: "Test Staff", email: "staff@example.test", role: "staff", password: await bcrypt.hash("test passphrase", 4) });
  server = await new Promise(resolve => { const listener = http.createServer(handler).listen(0, "127.0.0.1", () => resolve(listener)); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { if (server) await new Promise(resolve => server.close(resolve)); await mongoose.disconnect(); await mongo?.stop(); });

function request(path, { method = "GET", cookie, requestOrigin, body } = {}) {
  return fetch(base + path, { method, headers: { ...(cookie ? { Cookie: cookie } : {}), ...(requestOrigin ? { Origin: requestOrigin } : {}), ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
}

test("function routing preserves query strings and serves health and database readiness", async () => {
  assert.equal(resolveRequestUrl("/api/index?__rje_path=tiktok/finance/earnings&from=2026-12-01"), "/api/tiktok/finance/earnings?from=2026-12-01");
  assert.equal(resolveRequestUrl("/api/tiktok/orders?page=2&__rje_path=tiktok/orders"), "/api/tiktok/orders?page=2");
  assert.equal(resolveRequestUrl("/api/index?__rje_path=../dashboard"), null);
  assert.equal((await request("/api/index?__rje_path=health")).status, 200);
  assert.equal((await request("/api/ready")).status, 200);
  const protectedResponse = await request("/api/tiktok/finance/earnings");
  assert.equal(protectedResponse.status, 401);
  assert.equal(protectedResponse.headers.get("cache-control"), "no-store");
  assert.equal(protectedResponse.headers.get("x-content-type-options"), "nosniff");
  assert.equal((await request("/api/tiktok/finance/transactions?status=reconciled&status=awaiting_cost")).status, 400);
  assert.equal((await request("/api/tiktok/finance/transactions?status%5B%24ne%5D=unknown")).status, 400);
});

test("production login creates an HTTP-only secure cookie and enforces origin and revocation", async () => {
  const body = { username: "admin", password: "test passphrase" };
  assert.equal((await request("/api/auth/login", { method: "POST", body })).status, 403);
  const logged = await request("/api/auth/login", { method: "POST", requestOrigin: origin, body });
  assert.equal(logged.status, 200);
  const session = logged.headers.get("set-cookie");
  assert.match(session, /^__Host-rje_session=/);
  for (const flag of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) assert.ok(session.includes(flag));
  assert.equal((await logged.json()).token, undefined);
  const cookie = session.split(";")[0];
  assert.equal((await request("/api/auth/me", { cookie })).status, 200);
  assert.equal((await request("/api/tiktok/finance/earnings", { cookie })).status, 200);
  assert.equal((await request("/api/auth/logout", { cookie, method: "POST", requestOrigin: "https://other.example.test" })).status, 403);
  const logout = await request("/api/auth/logout", { cookie, method: "POST", requestOrigin: origin });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie"), /__Host-rje_session=;/);
  assert.equal((await request("/api/auth/me", { cookie })).status, 401);
});

test("refresh observes the replacement token written by another function instance", async t => {
  await Shop.create({ shopId: "test-shop", status: "connected", accessToken: encryptToken("old-access"), refreshToken: encryptToken("old-refresh"), tokenRefreshOwner: "other-worker", tokenRefreshLeaseUntil: new Date(Date.now() + 60000) });
  const mock = t.mock.method(globalThis, "fetch", () => { throw new Error("Should reuse the completed refresh"); });
  const pending = refreshAccessToken("old-access");
  await new Promise(resolve => setTimeout(resolve, 100));
  await Shop.updateOne({ shopId: "test-shop" }, { $set: { accessToken: encryptToken("new-access"), refreshToken: encryptToken("new-refresh") }, $unset: { tokenRefreshOwner: 1, tokenRefreshLeaseUntil: 1 } });
  assert.equal(await pending, "new-access");
  assert.equal(mock.mock.callCount(), 0);
});

test("staff cannot enqueue finance synchronization and the raw webhook body is verified", async () => {
  const logged = await request("/api/auth/login", { method: "POST", requestOrigin: origin, body: { username: "staff", password: "test passphrase" } });
  const cookie = logged.headers.get("set-cookie").split(";")[0];
  assert.equal((await request("/api/tiktok/finance/sync", { method: "POST", cookie, requestOrigin: origin, body: {} })).status, 403);
  const payload = '{ "tts_notification_id": "fixture-webhook", "type": 999, "shop_id": "test-shop", "data": {} }';
  const signature = crypto.createHmac("sha256", process.env.TIKTOK_APP_SECRET).update(process.env.TIKTOK_APP_KEY).update(payload).digest("hex");
  const send = authorization => fetch(base + "/api/index?__rje_path=tiktok/webhooks", { method: "POST", headers: { "Content-Type": "application/json", authorization }, body: payload });
  assert.equal((await send("0".repeat(64))).status, 401);
  assert.equal((await send(signature)).status, 200);
});
