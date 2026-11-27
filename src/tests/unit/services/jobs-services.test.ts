import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getJobById } from '../../../repositories/jobs-repositories.js';
import { getJobService } from '../../../services/jobs-services.js';

vi.mock('../../../repositories/jobs-repositories.js', () => ({
  getJobById: vi.fn(),
}));

describe('getJobService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the job status when the job exists', async () => {
    const job = {
      id: 'job-1',
      project_id: 'project-1',
      type: 'ZIP_COMPRESSION',
      status: 'PROCESSING',
      output_file_id: null,
      error_message: null,
      created_at: new Date(),
      updated_at: new Date(),
    };

    vi.mocked(getJobById).mockResolvedValue(job);

    const result = await getJobService('project-1', 'job-1');

    expect(getJobById).toHaveBeenCalledWith('project-1', 'job-1');

    expect(result).toEqual({
      id: 'job-1',
      status: 'PROCESSING',
    });
  });

  it('throws 404 when the job does not exist', async () => {
    vi.mocked(getJobById).mockResolvedValue(null);

    await expect(getJobService('project-1', 'job-1')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('propagates repository errors', async () => {
    vi.mocked(getJobById).mockRejectedValue(new Error('Database connection failed'));

    await expect(getJobService('project-1', 'job-1')).rejects.toThrow('Database connection failed');
  });
});
