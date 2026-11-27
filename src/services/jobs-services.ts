import { AppError } from '../utils/app-error.js';

import { createZipJob, getJobById } from '../repositories/jobs-repositories.js';
import { formatJobStatusResponse } from '../utils/job-status-response.js';

export const createZipJobService = async (projectId: string, fileIds: unknown) => {
  if (typeof projectId !== 'string' || !projectId.trim()) {
    throw new AppError('Invalid project ID', 400);
  }

  if (
    !Array.isArray(fileIds) ||
    fileIds.length === 0 ||
    fileIds.some((id) => typeof id !== 'string' || !id.trim())
  ) {
    throw new AppError('At least one valid file ID is required', 400);
  }

  if (new Set(fileIds).size !== fileIds.length) {
    throw new AppError('Duplicate file IDs are not allowed', 400);
  }

  return createZipJob(projectId, fileIds);
};

export const getJobService = async (projectId: string, jobId: string) => {
  if (!projectId?.trim() || !jobId?.trim()) {
    throw new AppError('Invalid project ID or job ID', 400);
  }

  const job = await getJobById(projectId, jobId);

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  return formatJobStatusResponse(job);
};
