import { describe, it, afterEach, expect, beforeEach } from 'vitest';
import app from '../../app.js';

import { pool } from '../../config/database.js';
import request from 'supertest';
import { cleanTestDatabase } from '../helpers/cleanup-helpers.js';
import { createTestProject, projectRoute } from '../helpers/project-helpers.js';
import { uploadTestFiles } from '../helpers/file-helpers.js';
import { jobsRoute } from './jobs.test.js';
import { JobStatus } from '../../types/project-type.js';

beforeEach(async () => {
  await cleanTestDatabase();
});

afterEach(async () => {
  await cleanTestDatabase();
});

describe(`POST ${projectRoute}`, () => {
  it('should create a project successfully', async () => {
    const payload = {
      name: 'Project integration',
      description: 'Project integration test',
    };

    const response = await request(app).post(projectRoute).send(payload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Project created successfully');

    expect(response.body.data.id).toBeDefined();
    expect(response.body.data.created_at).toBeDefined();

    const dbResult = await pool.query('SELECT * FROM projects WHERE id = $1', [
      response.body.data.id,
    ]);

    expect(dbResult.rowCount).toBe(1);
    expect(dbResult.rows[0].name).toBe(payload.name);
    expect(dbResult.rows[0].description).toBe(payload.description);
  });

  it('Should throw 400, for invalid name value', async () => {
    const payload = {
      description: 'Project integration test',
    };

    const response = await request(app).post(projectRoute).send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Please provide valid name value');
  });
});

describe(`GET ${projectRoute}`, () => {
  it('should fetch all projects if projects exists', async () => {
    await createTestProject();

    const response = await request(app).get(projectRoute);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data.length).toBe(1);
    expect(response.body.data[0].name).toBe('Project integration');
  });

  it("should return [] if projects don't exists", async () => {
    const response = await request(app).get(projectRoute);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data).toEqual([]);
  });
});

describe(`GET ${projectRoute}/id`, () => {
  it('should fetch project by Id if project exists', async () => {
    const projectData = await createTestProject();

    const response = await request(app).get(`${projectRoute}/${projectData.id}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data.name).toBe('Project integration');
    expect(response.body.data.id).toBe(projectData.id);
  });

  it('should return 404, if project not found', async () => {
    const projectsResponse = await request(app).get(`${projectRoute}/proj_123`);

    expect(projectsResponse.status).toBe(404);
    expect(projectsResponse.body.success).toBe(false);
  });
});

describe(`PATCH ${projectRoute}/id`, () => {
  it('should update project details by Id if project exists', async () => {
    const projectData = await createTestProject();

    const response = await request(app).patch(`${projectRoute}/${projectData.id}`).send({
      name: 'Project intergration updated',
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toEqual('Project updated successfully');

    const dbResult = await pool.query('SELECT * FROM projects WHERE id = $1', [projectData.id]);

    expect(dbResult.rowCount).toBe(1);
    expect(dbResult.rows[0].name).toBe('Project intergration updated');
  });

  it('should return 404, if project not found', async () => {
    const projectsResponse = await request(app).patch(`${projectRoute}/proj_123`).send({
      name: 'Updated name',
    });

    expect(projectsResponse.status).toBe(404);
    expect(projectsResponse.body.success).toBe(false);
  });

  it('should return 400, if payload body is empty', async () => {
    const projectData = await createTestProject();
    const projectsResponse = await request(app).patch(`${projectRoute}/${projectData.id}`).send({});

    expect(projectsResponse.status).toBe(400);
    expect(projectsResponse.body.success).toBe(false);

    await pool.query('DELETE FROM projects');
  });
});

describe(`DELETE ${projectRoute}/id`, () => {
  it('should delete a project if project exists', async () => {
    const projectData = await createTestProject();

    const response = await request(app).delete(`${projectRoute}/${projectData.id}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toEqual('Project deleted successfully');

    const getResponse = await request(app).get(`${projectRoute}/${projectData.id}`);

    expect(getResponse.status).toBe(404);
  });

  it('should return 404, if project not found', async () => {
    const response = await request(app).delete(`${projectRoute}/proj_123`);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  it('should return 409, prevent project deletion for PENDING and PROCESSING jobs', async () => {
    const project = await createTestProject();
    const uploadedFilesData = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);
    const fileId = uploadedFilesData.body.data[0].id;
    const url = `${jobsRoute.replace(':projectId', project.id)}/zip`;

    const response = await request(app)
      .post(url)
      .send({
        fileIds: [fileId],
      });

    const jobId = response.body.data.id;
    expect(response.status).toBe(202);
    expect(response.body.message).toBe('ZIP job created successfully');
    expect(response.body.data.status).toBe(JobStatus.PENDING);

    const deleteResponse1 = await request(app).delete(`${projectRoute}/${project.id}`);
    expect(deleteResponse1.status).toBe(409);
    expect(deleteResponse1.body.message).toBe('Cannot delete project with active jobs');

    // Simulate dispatcher claiming the job
    await pool.query(`UPDATE jobs SET status = $1 WHERE id = $2`, [JobStatus.PROCESSING, jobId]);

    const deleteResponse2 = await request(app).delete(`${projectRoute}/${project.id}`);
    expect(deleteResponse2.status).toBe(409);
    expect(deleteResponse2.body.message).toBe('Cannot delete project with active jobs');
  });
});
