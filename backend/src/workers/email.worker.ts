import { Worker } from "bullmq";
import { EMAIL_QUEUE, WORKER_CONCURRENCY_LEVEL } from "../utils/constants.js";
import { sendEmail } from "../services/email.service.js";
import connection from "../lib/redis.js";
import { prisma } from "../lib/prisma.js";
import {
  PARENT_EMAIL_STATE,
  RECIPIENT_EMAIL_STATE,
} from "../utils/constants.js";
import type { SendEmailPayload } from "../types/email.js";

/*
  In-memory tracker for each parent email
*/
type ParentTracker = {
  total: number;
  processed: number;
  sent: number;
  failed: number;
};

const parentTracker = new Map<number, ParentTracker>();

async function updateParent(parentEmailId: number, tracker: ParentTracker) {
  let finalStatus = PARENT_EMAIL_STATE.PARTIAL_FAILED;

  if(tracker.failed === 0) {
    finalStatus = PARENT_EMAIL_STATE.COMPLETED;
  }
  else if(tracker.sent === 0) {
    finalStatus = PARENT_EMAIL_STATE.FAILED;
  }

  await prisma.email.update({
    where: { id: parentEmailId },
    data: {
      status: finalStatus,
      sentCount: tracker.sent,
      failedCount: tracker.failed,
      completedAt: new Date(),
    },
  });

  parentTracker.delete(parentEmailId);
}

export const emailWorker = new Worker(
  EMAIL_QUEUE,
  async(job) => {
    const data = job.data as SendEmailPayload;

    const attempt = job.attemptsMade + 1;
    const maxAttempts = job.opts.attempts ?? 1;


    // initialize map
    if(!parentTracker.has(data.parentEmailId)) {
      const parent = await prisma.email.findUnique({
        where: { id: data.parentEmailId },
        select: { totalRecipients: true },
      });

      if(!parent) {
        throw new Error("Parent email not found");
      }

      parentTracker.set(data.parentEmailId, {
        total: parent.totalRecipients,
        processed: 0,
        sent: 0,
        failed: 0,
      });
    }

    const tracker = parentTracker.get(data.parentEmailId)!;

    try {
      await sendEmail(data);

      await prisma.emailRecipient.update({
        where: { id: data.recipientId },
        data: {
          status: RECIPIENT_EMAIL_STATE.SENT,
          sentAt: new Date(),
          attemptCount: attempt,
        },
      });

      tracker.sent += 1;
      tracker.processed += 1;
    }
    catch (error) {
      if(attempt >= maxAttempts) {
        await prisma.emailRecipient.update({
          where: { id: data.recipientId },
          data: {
            status: RECIPIENT_EMAIL_STATE.FAILED,
            attemptCount: attempt,
          },
        });

        tracker.failed += 1;
        tracker.processed += 1;
      }
      else {
        await prisma.emailRecipient.update({
          where: { id: data.recipientId },
          data: {
            attemptCount: attempt,
          },
        });
      }

      throw error;
    }

    /*
      Check if all recipients finished
    */
    if (tracker.processed === tracker.total) {
      await updateParent(data.parentEmailId, tracker);
    }

    return {
      success: true,
      attempt,
    };
  },
  { connection, concurrency: WORKER_CONCURRENCY_LEVEL}
);

emailWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

emailWorker.on("failed", (job, err) => {
  console.log(`Job ${job?.id ?? "unknown"} failed: ${err.message}`);
});