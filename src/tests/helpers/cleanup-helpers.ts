import { pool } from '../../config/database.js';

export const cleanTestDatabase = async () => {
  await pool.query('DELETE FROM job_files');
  await pool.query('DELETE FROM jobs');
  await pool.query('DELETE FROM files');
  await pool.query('DELETE FROM projects');
};
