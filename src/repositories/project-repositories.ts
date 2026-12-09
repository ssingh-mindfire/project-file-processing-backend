import { pool } from '../config/database.js';
import { JobStatus, type ICreateProjectInput, type IProjectUpdate } from '../types/project-type.js';
import { AppError } from '../utils/app-error.js';

export const createProject = async (input: ICreateProjectInput) => {
  const query = `INSERT INTO projects (id, name, description) 
    VALUES ($1, $2, $3)
    RETURNING id, name, description, created_at;
    `;

  const id = `proj_${crypto.randomUUID()}`;

  const values = [id, input.name, input.description ?? null];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const getAllProjects = async () => {
  const query = `SELECT * FROM projects;`;
  const result = await pool.query(query);
  return result.rows;
};

export const getProjectById = async (projectId: string) => {
  const result = await pool.query(
    `SELECT
       p.id,
       p.name,
       p.description,
       (
         SELECT COUNT(*)::int
         FROM files f
         WHERE f.project_id = p.id
       ) AS "filesCount",
       (
         SELECT COUNT(*)::int
         FROM jobs j
         WHERE j.project_id = p.id
       ) AS "jobsCount",
       p.created_at AS "createdAt"
     FROM projects p
     WHERE p.id = $1`,
    [projectId],
  );
  return result.rows[0] ?? null;
};

export const updateProject = async (projectId: string, data: IProjectUpdate): Promise<boolean> => {
  const values: (string | null)[] = [projectId];
  const updates: string[] = [];

  if (data.name !== undefined) {
    values.push(data.name);
    updates.push(`name = $${values.length}`);
  }

  if (data.description !== undefined) {
    values.push(data.description);
    updates.push(`description = $${values.length}`);
  }

  if (updates.length === 0) {
    throw new Error('No project fields provided');
  }

  const result = await pool.query(
    `UPDATE projects
     SET ${updates.join(', ')},
         updated_at = NOW()
     WHERE id = $1`,
    values,
  );

  return result.rowCount === 1;
};

export const deleteProject = async (projectId: string) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const project = await client.query(
      `SELECT id
      FROM projects
      WHERE id = $1
      FOR UPDATE`,
      [projectId],
    );

    if (project.rowCount === 0) {
      throw new AppError('Project not found', 404);
    }

    const activeJobs = await client.query(
      `SELECT id
       FROM jobs
       WHERE project_id = $1
         AND status IN ($2, $3)
       FOR UPDATE`,
      [projectId, JobStatus.PENDING, JobStatus.PROCESSING],
    );

    if (activeJobs.rows.length > 0) {
      throw new AppError('Cannot delete project with active jobs', 409);
    }

    const files = await client.query(
      `SELECT storage_path
       FROM files 
       WHERE project_id = $1`,
      [projectId],
    );

    await client.query(
      `DELETE FROM projects 
      WHERE id = $1`,
      [projectId],
    );
    await client.query('COMMIT');
    return files.rows.map((file) => file.storage_path);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
