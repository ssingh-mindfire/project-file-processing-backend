import { randomUUID } from 'node:crypto';
import { pool } from '../config/database.js';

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
  const query = `Delete FROM files where id = $1 AND project_id = $2 RETURNING id, storage_path`;
  const results = await pool.query(query, [fileId, projectId]);
  return results.rows[0];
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
