import "dotenv/config";
import { createApp } from "./app.js";
import connectDatabase from "./config/database.js";
import { startBackgroundWorkers } from "./worker.js";

const port = process.env.PORT || 5000;
const host = process.env.HOST || "0.0.0.0";
try {
  await connectDatabase();
  await startBackgroundWorkers();
  createApp().listen(port, host, () => console.log(`Server running at http://${host}:${port}`));
} catch (error) {
  console.error("Unable to start server", { name: error.name, code: error.code });
  process.exitCode = 1;
}
