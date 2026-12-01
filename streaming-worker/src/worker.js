import "dotenv/config";
import { Worker } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL || "redis://127.0.0.1:6379", { maxRetriesPerRequest: null });

const worker = new Worker("liveseller-jobs", async job => {
  if (job.name === "prepare-live-session") {
    // Production implementation:
    // 1) load tenant-scoped session and authorized assets
    // 2) build audio/video scene with FFmpeg or approved avatar provider
    // 3) publish only to a destination explicitly authorized by the platform/account
    // This starter intentionally does not scrape TikTok or bypass LIVE permissions.
    return { status: "prepared", sessionId: job.data.sessionId, note: "Connect an approved streaming destination before publishing." };
  }
  throw new Error(`Unsupported job: ${job.name}`);
}, { connection, concurrency: Number(process.env.WORKER_CONCURRENCY || 1) });

worker.on("completed", job => console.log("job completed", job.id));
worker.on("failed", (job, err) => console.error("job failed", job?.id, err.message));
console.log("AI LiveSeller worker listening");
