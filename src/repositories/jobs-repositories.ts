import { randomUUID } from 'node:crypto';
import { pool } from '../config/database.js';
import { AppError } from '../utils/app-error.js';
import { JobStatus, type IZipOutput } from '../types/project-type.js';

export const createZipJob = async (projectId: string, fileIds: string[]) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock the project against concurrent deletion
    const project = await client.query(
      `SELECT id
       FROM projects
       WHERE id = $1
       FOR KEY SHARE`,
      [projectId],
    );

    if (project.rowCount === 0) {
      throw new AppError('Project not found', 404);
    }

    // Lock selected files while creating their associations.
    const files = await client.query(
      `SELECT id
       FROM files
       WHERE project_id = $1
         AND id = ANY($2::varchar[])
         AND file_type = 'UPLOADED'
       FOR UPDATE`,
      [projectId, fileIds],
    );

    if (files.rowCount !== fileIds.length) {
      throw new AppError('One or more files are invalid or do not belong to this project', 400);
    }

    const jobId = randomUUID();

    const result = await client.query(
      `INSERT INTO jobs (id, project_id, type, status)
       VALUES ($1, $2, 'ZIP_COMPRESSION', $3)
       RETURNING 
         id, project_id, type, status, created_at`,
      [jobId, projectId, JobStatus.PENDING],
    );

    await client.query(
      `INSERT INTO job_files (job_id, file_id)
       SELECT $1, unnest($2::varchar[])`,
      [jobId, fileIds],
    );

    await client.query('COMMIT');

    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getJobById = async (projectId: string, jobId: string) => {
  const result = await pool.query(
    `SELECT *
     FROM jobs
     WHERE project_id = $1 AND id = $2`,
    [projectId, jobId],
  );

  return result.rows[0] ?? null;
};

export const claimNextZipJob = async () => {
  const result = await pool.query(
    `WITH next_job AS (
       SELECT id
       FROM jobs
       WHERE status = $1
         AND type = 'ZIP_COMPRESSION'
       ORDER BY created_at, id
       FOR UPDATE SKIP LOCKED
       LIMIT 1
     )
     UPDATE jobs AS j
     SET status = $2,
         updated_at = NOW()
     FROM next_job
     WHERE j.id = next_job.id
     RETURNING j.*`,
    [JobStatus.PENDING, JobStatus.PROCESSING],
  );

  return result.rows[0] ?? null;
};

export const markJobFailed = async (jobId: string, errorMessage: string) => {
  const result = await pool.query(
    `UPDATE jobs
     SET status = $3,
         error_message = $2,
         updated_at = NOW()
     WHERE id = $1
       AND status = $4
     RETURNING *`,
    [jobId, errorMessage, JobStatus.FAILED, JobStatus.PROCESSING],
  );

  return result.rows[0] ?? null;
};

export const getJobFiles = async (jobId: string) => {
  const result = await pool.query(
    `SELECT f.id, f.original_name, f.storage_path
    FROM job_files jf
    JOIN files f ON f.id = jf.file_id
    WHERE jf.job_id = $1`,
    [jobId],
  );
  return result.rows;
};

export const completeZipJob = async (jobId: string, projectId: string, output: IZipOutput) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const fileId = randomUUID();

    await client.query(
      `INSERT INTO files (
         id, project_id, original_name, stored_name,
         size, storage_path, file_type, mime_type
       )
       VALUES ($1, $2, $3, $4, $5, $6,
               'GENERATED', 'application/zip')`,
      [fileId, projectId, output.storedName, output.storedName, output.size, output.storagePath],
    );

    const result = await client.query(
      `UPDATE jobs
      SET status = $1,
          progress = 100,
          output_file_id = $2,
          updated_at = NOW()
      WHERE id = $3
        AND project_id = $4
        AND status = $5
      RETURNING *`,
      [JobStatus.COMPLETED, fileId, jobId, projectId, JobStatus.PROCESSING],
    );

    if (result.rowCount !== 1) {
      throw new Error('Job is not in PROCESSING state');
    }

    await client.query('COMMIT');

    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const updateJobProgress = async (jobId: string, progress: number) => {
  const result = await pool.query(
    `UPDATE jobs
     SET progress = $2,
         updated_at = NOW()
     WHERE id = $1
       AND status = $3
       AND progress < $2
     RETURNING progress`,
    [jobId, progress, JobStatus.PROCESSING],
  );

  return result.rows[0] ?? null;
};
