import "dotenv/config";
import { pathToFileURL } from "node:url";
import connectDatabase from "./config/database.js";
import { validateRuntimeConfig } from "./config/runtime.js";
import { startSyncWorker } from "./services/tiktokSyncJobService.js";
import { startCSWorker } from "./services/tiktokCustomerService.js";
import { startTikTokSettlementScheduler } from "./services/tiktokSettlementService.js";
import { startTikTokOrderScheduler } from "./services/tiktokOrderService.js";
import { startTikTokProductScheduler } from "./services/tiktokProductService.js";
import { registerSupportedTikTokWebhooks } from "./services/tiktokWebhookService.js";

export async function startBackgroundWorkers() {
  await startSyncWorker();
  await startCSWorker();
  startTikTokSettlementScheduler();
  startTikTokOrderScheduler();
  startTikTokProductScheduler();
  if (process.env.TIKTOK_WEBHOOK_URL && process.env.TIKTOK_AUTO_REGISTER_WEBHOOKS !== "false") {
    const timer = setTimeout(() => registerSupportedTikTokWebhooks().catch(error => console.error("TikTok webhook registration failed", { name: error.name, code: error.code })), 60_000);
    timer.unref();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    validateRuntimeConfig();
    await connectDatabase();
    await startBackgroundWorkers();
    // Keep a dedicated worker process alive even while all queue timers are idle.
    setInterval(() => {}, 60_000);
    console.log("RJE background workers started");
  } catch (error) {
    console.error("Unable to start workers", { name: error.name, code: error.code });
    process.exitCode = 1;
  }
}
