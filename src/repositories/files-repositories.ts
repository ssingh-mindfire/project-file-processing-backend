import { randomUUID } from 'node:crypto';
import { pool } from '../config/database.js';
import { AppError } from '../utils/app-error.js';
import { JobStatus } from '../types/project-type.js';

export const createFiles = async (projectId: string, files: Express.Multer.File[]) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const records = [];

    for (const file of files) {
      const query = `
        INSERT INTO files (
          id,
          project_id,
          original_name,
          stored_name,
          size,
          storage_path,
          file_type,
          mime_type
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'UPLOADED', $7)
        RETURNING *
      `;
      const values = [
        randomUUID(),
        projectId,
        file.originalname,
        file.filename,
        file.size,
        file.path,
        file.mimetype,
      ];
      const results = await client.query(query, values);
      records.push(results.rows[0]);
    }
    await client.query('COMMIT');
    return records;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getProjectFiles = async (projectId: string) => {
  const query = `SELECT
       id AS "fileId",
       original_name AS name,
       size::double precision AS size
     FROM files
     WHERE project_id = $1
       AND file_type = 'UPLOADED'
     ORDER BY created_at DESC`;
  const results = await pool.query(query, [projectId]);
  return results.rows;
};

export const deleteFile = async (projectId: string, fileId: string) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const fileResult = await client.query(
      `SELECT id, storage_path, file_type 
      FROM files 
      WHERE id = $1 and project_id = $2`,
      [fileId, projectId],
    );

    const file = fileResult.rows[0];
    if (!file) {
      throw new AppError('File not found', 404);
    }

    if (file.file_type === 'GENERATED') {
      throw new AppError('Generated files cannot be deleted', 409);
    }

    const activeJobs = await client.query(
      `SELECT j.id
        FROM job_files jf
        JOIN jobs j ON j.id = jf.job_id
        WHERE jf.file_id = $1
         AND j.status IN ($2, $3)
        FOR UPDATE of j`,
      [fileId, JobStatus.PENDING, JobStatus.PROCESSING],
    );

    if (activeJobs.rowCount && activeJobs.rowCount > 0) {
      throw new AppError('Cannot delete file while it is being used by an active job', 409);
    }

    const result = await client.query(
      `Delete FROM files 
      where id = $1 AND project_id = $2 
      RETURNING id, storage_path`,
      [fileId, projectId],
    );

    await client.query('COMMIT');

    return result.rows[0] ?? null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getFileById = async (fileId: string) => {
  const result = await pool.query(
    `SELECT id, project_id, original_name, storage_path,
            mime_type, size, file_type
     FROM files
     WHERE id = $1`,
    [fileId],
  );

  return result.rows[0] ?? null;
};
