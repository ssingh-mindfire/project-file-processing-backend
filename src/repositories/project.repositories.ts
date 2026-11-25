import { pool } from "../config/database.js";

export interface CreateProjectInputDTO {
  name: string;
  description: string | null;
}

export const createProject = async (input: CreateProjectInputDTO) => {
  const query = `INSERT INTO projects (id, name, description) 
    VALUES ($1, $2, $3)
    RETURNING *;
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

export const getProjectById = async (id: string) => {
  const query = `Select * FROM projects WHERE id = $1;`;
  const results = await pool.query(query, [id]);
  return results.rows[0] ?? null;
};
