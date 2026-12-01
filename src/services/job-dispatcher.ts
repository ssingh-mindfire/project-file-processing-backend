import { rm } from 'node:fs/promises';

import {
  claimNextZipJob,
  getJobFiles,
  completeZipJob,
  markJobFailed,
  updateJobProgress,
} from '../repositories/jobs-repositories.js';

import { runZipWorker } from '../workers/run-zip-worker.js';

let running = false;
let timer: NodeJS.Timeout | undefined;

const processNextJob = async (): Promise<void> => {
  if (running) return;

  running = true;

  try {
    const job = await claimNextZipJob();

    if (!job) return;

    let output: Awaited<ReturnType<typeof runZipWorker>> | undefined;

    try {
      const files = await getJobFiles(job.id);

      if (files.length === 0) {
        throw new Error('No files found for ZIP job');
      }

      output = await runZipWorker(
        {
          jobId: job.id,
          files,
        },
        (progress) => {
          void updateJobProgress(job.id, progress).catch((error) => {
            console.error(`Failed to update progress for job ${job.id}:`, error);
          });
        },
      );

      await completeZipJob(job.id, job.project_id, output);

      console.log(`ZIP job ${job.id} completed`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ZIP processing failed';

      // ZIP bani thi lekin completion fail hua.
      if (output) {
        await rm(output.storagePath, {
          force: true,
        }).catch((cleanupError) => {
          console.error('ZIP cleanup failed', cleanupError);
        });
      }

      await markJobFailed(job.id, message);
    }
  } catch (error) {
    console.error('Dispatcher error:', error);
  } finally {
    running = false;
  }
};

export const startJobDispatcher = (): void => {
  if (timer) return;

  void processNextJob();

  timer = setInterval(() => {
    void processNextJob();
  }, 2000);
};

export const stopJobDispatcher = (): void => {
  if (timer) {
    clearInterval(timer);
    timer = undefined;
  }
};
