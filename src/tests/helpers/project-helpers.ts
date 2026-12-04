import request from 'supertest';
import app from '../../app.js';
import { expect } from 'vitest';

export const projectRoute = '/api/projects';

export const createTestProject = async () => {
  const response = await request(app).post(projectRoute).send({
    name: 'Project integration',
    description: 'Project integration test',
  });
  expect(response.status).toBe(201);

  return response.body.data;
};
