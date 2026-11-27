import type { IJobStatusRow } from '../types/project-type.js';
import { AppError } from './app-error.js';

export const formatJobStatusResponse = (job: IJobStatusRow) => {
  const id = job.id;
  const status = job.status;

  switch (status) {
    case 'PENDING':
      return {
        id,
        status,
        created_at: job.created_at,
      };

    case 'PROCESSING':
      return {
        id,
        status,
      };

    case 'COMPLETED':
      return {
        id,
        status,
        output_file_id: job.output_file_id,
        completed_at: job.updated_at,
      };

    case 'FAILED':
      return {
        id,
        status,
        error_message: job.error_message,
      };

    default:
      throw new AppError('Invalid job status', 500);
  }
};
