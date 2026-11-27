import { Worker } from 'node:worker_threads';

interface ZipWorkerInput {
  jobId: string;
  files: {
    id: string;
    original_name: string;
    storage_path: string;
  }[];
}

interface ZipWorkerOutput {
  storagePath: string;
  storedName: string;
  size: number;
}

export const runZipWorker = (input: ZipWorkerInput): Promise<ZipWorkerOutput> => {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./zip-worker.js', import.meta.url), { workerData: input });

    worker.once('message', (message) => {
      if (message.type === 'completed') {
        resolve(message.output);
      } else {
        reject(new Error(message.error));
      }
    });

    worker.once('error', reject);

    worker.once('exit', (code) => {
      reject(new Error(`ZIP worker exited before completion: ${code}`));
    });
  });
};
