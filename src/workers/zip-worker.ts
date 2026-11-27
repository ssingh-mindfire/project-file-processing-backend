import { parentPort, workerData } from 'node:worker_threads';
import { createWriteStream } from 'node:fs';
import { mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { ZipArchive } from 'archiver';

interface ZipFile {
  id: string;
  original_name: string;
  storage_path: string;
}

interface ZipWorkerData {
  jobId: string;
  files: ZipFile[];
}

const { jobId, files } = workerData as ZipWorkerData;

const createZip = async () => {
  const directory = path.resolve(process.cwd(), 'storage', 'generated');

  await mkdir(directory, { recursive: true });

  const storedName = `${jobId}.zip`;
  const storagePath = path.join(directory, storedName);

  const output = createWriteStream(storagePath, {
    flags: 'wx',
  });

  const archive = new ZipArchive({
    zlib: { level: 6 },
  });

  try {
    const completed = new Promise<void>((resolve, reject) => {
      output.once('close', resolve);
      output.once('error', reject);
      archive.once('error', reject);
      archive.once('warning', reject);
    });

    archive.pipe(output);

    for (const file of files) {
      archive.file(file.storage_path, {
        name: `${file.id}-${file.original_name}`,
      });
    }

    await Promise.all([archive.finalize(), completed]);

    const info = await stat(storagePath);

    return {
      storagePath,
      storedName,
      size: info.size,
    };
  } catch (error) {
    archive.abort();
    output.destroy();

    await rm(storagePath, { force: true }).catch(() => {});

    throw error;
  }
};

createZip()
  .then((output) => {
    parentPort?.postMessage({
      type: 'completed',
      output,
    });
  })
  .catch((error: unknown) => {
    parentPort?.postMessage({
      type: 'failed',
      error: error instanceof Error ? error.message : 'ZIP creation failed',
    });
  });
