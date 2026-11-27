import { pool } from '../config/database.js';
import type { ICreateProjectInput, IProjectUpdate } from '../types/project-type.js';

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
