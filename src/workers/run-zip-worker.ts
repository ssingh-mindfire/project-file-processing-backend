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

interface ZipWorkerMessage {
  type: 'progress' | 'completed' | 'failed';
  progress?: number;
  output?: ZipWorkerOutput;
  error?: string;
}

export const runZipWorker = (
  input: ZipWorkerInput,
  onProgress: (progress: number) => void,
): Promise<ZipWorkerOutput> => {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./zip-worker.js', import.meta.url), { workerData: input });

    worker.on('message', (message: ZipWorkerMessage) => {
      if (message.type === 'progress') {
        if (message.progress !== undefined) {
          onProgress(message.progress);
        }
        return;
      }

      if (message.type === 'completed' && message.output) {
        resolve(message.output);
      } else if (message.type === 'failed') {
        reject(new Error(message.error ?? 'ZIP creation failed'));
      }
    });

    worker.once('error', reject);

    worker.once('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`ZIP worker exited with code: ${code}`));
      }
    });
  });
};
