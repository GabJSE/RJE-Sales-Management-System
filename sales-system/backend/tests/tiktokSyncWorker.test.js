import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Job from "../models/TikTokSyncJob.js";
import Shop from "../models/TikTokShop.js";
import { enqueueSync, startSyncWorker } from "../services/tiktokSyncJobService.js";

test("worker pauses while disconnected, backs off failures, and resumes polling", async t => {
  let state = 0; let now = 1000; let tick; let calls = 0; let claims = 0; const logs = [];
  let queuedJob = null; let releaseRecovery; let blockRecovery = false;
  const descriptor = Object.getOwnPropertyDescriptor(mongoose.connection, "readyState");
  Object.defineProperty(mongoose.connection, "readyState", { configurable: true, get: () => state });
  t.after(() => { if (descriptor) Object.defineProperty(mongoose.connection, "readyState", descriptor); else delete mongoose.connection.readyState; });
  t.mock.method(Date, "now", () => now);
  t.mock.method(globalThis, "setInterval", (callback, interval) => { if (interval === 2000) tick = callback; return { unref() {} }; });
  t.mock.method(globalThis, "clearInterval", () => {});
  t.mock.method(console, "error", (...args) => logs.push(args));
  t.mock.method(Job, "init", async () => {});
  t.mock.method(Job, "updateMany", async () => {
    calls++;
    if (calls === 1) throw Object.assign(new Error("mongodb://secret-credentials"), { name: "MongoNetworkError", cause: { code: "ECONNRESET" } });
    if (blockRecovery) { blockRecovery = false; await new Promise(resolve => { releaseRecovery = resolve; }); }
  });
  t.mock.method(Job, "findOneAndUpdate", () => ({ lean: async () => { claims++; const job = queuedJob; queuedJob = null; return job; } }));
  t.mock.method(Shop, "findOne", filter => ({ lean: async () => filter.status ? null : { shopId: "shop", status: "connected" } }));
  t.mock.method(Job, "create", async data => ({ ...data, _id: "created" }));
  const finished = [];
  t.mock.method(Job, "updateOne", async (_filter, update) => { finished.push(update.$set.status); return { matchedCount: 1 }; });
  await startSyncWorker(); assert.equal(calls, 0);
  state = 1; await tick(); assert.equal(calls, 1);
  assert.equal(logs[0][1].causeCode, "ECONNRESET");
  assert.equal(logs[0][1].retryInMs, 5000);
  assert.ok(!JSON.stringify(logs).includes("secret-credentials"));
  await enqueueSync("orders", {}, "scheduled");
  await tick(); assert.equal(calls, 1, "enqueue must not bypass connection-error backoff");
  now += 5000; await tick(); assert.equal(calls, 3);
  for (let i = 0; i < 4; i++) { now += 2000; await tick(); }
  assert.equal(calls, 3, "idle ticks should perform no database work");
  queuedJob = { _id: "remote", shopId: "shop", type: "orders", attempts: 1, maxAttempts: 4 };
  now += 2000; await tick(); assert.equal(calls, 5);
  assert.deepEqual(finished, ["failed"], "remote job discovered and finalized within ten seconds");
  now += 2000; await tick(); assert.equal(calls, 7, "processed work keeps the fast poll cadence");
  const idleClaims = claims;
  blockRecovery = true;
  await enqueueSync("products", {}, "scheduled");
  assert.equal(calls, 8, "local enqueue wakes idle worker immediately");
  await enqueueSync("settlements", {}, "scheduled");
  await tick(); assert.equal(calls, 8, "local wake cannot overlap active recovery");
  releaseRecovery();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(claims, idleClaims + 1);
  now += 2000; await tick(); assert.equal(claims, idleClaims + 2, "enqueue during a busy poll keeps the next poll responsive");
  state = 0; now += 10000; const lastCalls = calls; await tick(); assert.equal(calls, lastCalls);
});
