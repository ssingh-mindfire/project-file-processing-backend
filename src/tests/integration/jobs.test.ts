import { beforeEach, afterEach, describe, it, expect } from 'vitest';
import { cleanTestDatabase } from '../helpers/cleanup-helpers.js';
import { createTestProject } from '../helpers/project-helpers.js';
import { uploadTestFiles } from '../helpers/file-helpers.js';
import request from 'supertest';
import app from '../../app.js';

beforeEach(async () => {
  await cleanTestDatabase();
});

afterEach(async () => {
  await cleanTestDatabase();
});

export const jobsRoute = '/api/projects/:projectId/jobs';

describe(`POST ${jobsRoute}/zip`, async () => {
  it('should create a zip job, and return job details', async () => {
    const project = await createTestProject();
    const uploadedFilesData = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);
    const fileId = uploadedFilesData.body.data[0].id;
    const url = `${jobsRoute.replace(':projectId', project.id)}/zip`;
    console.log(url);
    console.log(fileId);

    const response = await request(app)
      .post(url)
      .send({
        fileIds: [fileId],
      });

    expect(response.status).toBe(202);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('ZIP job created successfully');
    expect(response.body.data).toBeDefined();
    expect(response.body.data.project_id).toEqual(project.id);
    expect(response.body.data.type).toEqual('ZIP_COMPRESSION');
    expect(response.body.data.status).toEqual('PENDING');
  });

  it('should throw 400, if project id is valid but files do not belong to this project', async () => {
    const project1 = await createTestProject();
    const project2 = await createTestProject();

    const uploadedFilesData = await uploadTestFiles(project1.id, [
      'src/tests/fixtures/sample1.pdf',
    ]);

    const url = `${jobsRoute.replace(':projectId', project2.id)}/zip`;

    const response = await request(app)
      .post(url)
      .send({
        fileIds: [uploadedFilesData.body.data[0].id],
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'One or more files are invalid or do not belong to this project',
    );
  });

  it('should throw 404, if project id is invalid', async () => {
    const url = `${jobsRoute.replace(':projectId', 'proj_123')}/zip`;

    const response = await request(app)
      .post(url)
      .send({
        fileIds: ['file_123'],
      });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Project not found');
  });
});

describe(`GET ${jobsRoute}/:jobId`, async () => {
  it('should fetch job status successfully, and return job details', async () => {
    const project = await createTestProject();
    const uploadedFilesData = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);
    const fileId = uploadedFilesData.body.data[0].id;

    const createJobURL = `${jobsRoute.replace(':projectId', project.id)}/zip`;

    const createJobData = await request(app)
      .post(createJobURL)
      .send({
        fileIds: [fileId],
      });
    const jobId = createJobData.body.data.id;

    const jobStatusURL = `${jobsRoute.replace(':projectId', project.id)}/${jobId}`;

    const response = await request(app).get(jobStatusURL);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data.id).toBe(jobId);
  });

  it('should throw 404, if job id is invalid', async () => {
    const project = await createTestProject();

    const jobId = 'job_123';

    const jobStatusURL = `${jobsRoute.replace(':projectId', project.id)}/${jobId}`;
    const response = await request(app).get(jobStatusURL);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Job not found');
  });
});
