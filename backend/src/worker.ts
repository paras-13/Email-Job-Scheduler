import "dotenv/config";
import { emailWorker } from "./workers/email.worker.js";

const shutdown = async () => {
  await emailWorker.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

