import { describe, expect, it } from 'vitest';
import { formatJobStatusResponse } from '../../../utils/job-status-response.js';
import { JobStatus, type IJobStatusRow } from '../../../types/project-type.js';

const baseJob: IJobStatusRow = {
  id: 'job_301',
  project_id: 'proj_1001',
  type: 'ZIP_COMPRESSION',
  status: JobStatus.PENDING,
  progress: 0,
  output_file_id: null,
  error_message: null,
  created_at: new Date('2025-01-15T10:40:00Z'),
  updated_at: new Date('2025-01-15T10:42:00Z'),
};

describe('formatJobStatusResponse', () => {
  it('returns created_at for a PENDING job', () => {
    const result = formatJobStatusResponse(baseJob);

    expect(result).toEqual({
      id: 'job_301',
      status: 'PENDING',
      created_at: baseJob.created_at,
    });
  });

  it('returns only jobId and status for PROCESSING', () => {
    const result = formatJobStatusResponse({
      ...baseJob,
      status: JobStatus.PROCESSING,
    });

    expect(result).toEqual({
      id: 'job_301',
      status: 'PROCESSING',
      progress: 0,
    });
  });

  it('return output_file_id and completed_at for COMPLETED', () => {
    const result = formatJobStatusResponse({
      ...baseJob,
      status: JobStatus.COMPLETED,
      output_file_id: 'file_zip_901',
      progress: 100,
    });

    expect(result).toEqual({
      id: 'job_301',
      status: JobStatus.COMPLETED,
      progress: 100,
      output_file_id: 'file_zip_901',
      completed_at: baseJob.updated_at,
    });
  });

  it('return error_message for FAILED', () => {
    const result = formatJobStatusResponse({
      ...baseJob,
      status: JobStatus.FAILED,
      error_message: 'Source file not found',
    });

    expect(result).toEqual({
      id: 'job_301',
      status: JobStatus.FAILED,
      error_message: 'Source file not found',
    });
  });
});
