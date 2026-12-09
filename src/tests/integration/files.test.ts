import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { createTestProject, projectRoute } from '../helpers/project-helpers.js';
import request from 'supertest';
import app from '../../app.js';
import { cleanTestDatabase } from '../helpers/cleanup-helpers.js';
import { binaryParser, filesRoute, uploadTestFiles } from '../helpers/file-helpers.js';
import { unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { pool } from '../../config/database.js';

beforeEach(async () => {
  await cleanTestDatabase();
});

afterEach(async () => {
  await cleanTestDatabase();
});

describe(`POST ${filesRoute}`, async () => {
  it('should upload files successfully, when project exists', async () => {
    const project = await createTestProject();

    const url = filesRoute.replace(':projectId', project.id);
    const response = await request(app)
      .post(url)
      .attach('files', 'src/tests/fixtures/sample1.pdf')
      .attach('files', 'src/tests/fixtures/sample2.pdf');

    const { success, message, data } = response.body;

    expect(response.status).toBe(200);
    expect(success).toBe(true);
    expect(message).toBe('Files uploaded successfully');
    expect(data.length).toBe(2);
    expect(data[0].original_name).toEqual('sample1.pdf');
    expect(data[1].original_name).toEqual('sample2.pdf');
  });

  it('should throw 400 when no files attach, when project exists', async () => {
    const project = await createTestProject();

    const url = filesRoute.replace(':projectId', project.id);
    const response = await request(app).post(url).field('description', 'Test upload');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Atleast one file is required');
  });

  it("should throw 404, when project don't exists", async () => {
    const url = filesRoute.replace(':projectId', 'proj_123');
    const response = await request(app).post(url);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Project not found');
  });
});

describe(`GET ${filesRoute}`, async () => {
  it('should load all files successfully, when project exists', async () => {
    const project = await createTestProject();
    await uploadTestFiles(project.id, [
      'src/tests/fixtures/sample1.pdf',
      'src/tests/fixtures/sample2.pdf',
    ]);

    const url = filesRoute.replace(':projectId', project.id);
    const response = await request(app).get(url);

    const { success, data } = response.body;

    expect(response.status).toBe(200);
    expect(success).toBe(true);
    expect(data.length).toBe(2);
    expect(data[0].name).toEqual('sample1.pdf');
    expect(data[1].name).toEqual('sample2.pdf');
  });

  it('should return [],  when no files exits and project exists', async () => {
    const project = await createTestProject();

    const url = filesRoute.replace(':projectId', project.id);
    const response = await request(app).get(url);

    const { success, data } = response.body;

    expect(response.status).toBe(200);
    expect(success).toBe(true);
    expect(data).toEqual([]);
  });

  it("should throw 404, when project don't exists", async () => {
    const url = filesRoute.replace(':projectId', 'proj_123');
    const response = await request(app).get(url);

    const { success, message } = response.body;

    expect(response.status).toBe(404);
    expect(success).toBe(false);
    expect(message).toBe('Project not found');
  });
});

describe(`DELETE ${filesRoute}/:fileId`, async () => {
  it('should Delete file successfully, when projectId & fileId is valid', async () => {
    const project = await createTestProject();
    const uploadedFileData = await uploadTestFiles(project.id, [
      'src/tests/fixtures/sample1.pdf',
      'src/tests/fixtures/sample2.pdf',
    ]);

    const url = filesRoute.replace(':projectId', project.id);
    const response = await request(app).delete(`${url}/${uploadedFileData.body.data[0].id}`);

    const { success, message, data } = response.body;

    expect(response.status).toBe(200);
    expect(success).toBe(true);
    expect(message).toBe('File deleted successfully');
    expect(data.fileId).toEqual(uploadedFileData.body.data[0].id);
  });

  it('should throw 404, when fileId or projectId invalid', async () => {
    const project = await createTestProject();

    const url = filesRoute.replace(':projectId', project.id);
    const response = await request(app).delete(`${url}/file_123`);

    const { success, message } = response.body;

    expect(response.status).toBe(404);
    expect(success).toBe(false);
    expect(message).toBe('File not found');
  });

  it('should thorw 409, prevent deletion of a GENERATED file', async () => {
    const project = await createTestProject();
    const fileId = randomUUID();

    await pool.query(
      `INSERT INTO files (
        id, project_id, original_name, stored_name,
        size, storage_path, file_type, mime_type
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'GENERATED', $7)`,
      [fileId, project.id, 'output.zip', 'output.zip', 1024, 'test-output.zip', 'application/zip'],
    );

    const response = await request(app).delete(`${projectRoute}/${project.id}/files/${fileId}`);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Generated files cannot be deleted');

    const file = await pool.query('SELECT id FROM files WHERE id = $1', [fileId]);

    expect(file.rowCount).toBe(1);
  });

  it('should throw 409, prevent deletion of a file used by a PENDING job', async () => {
    const project = await createTestProject();

    const uploadedFiles = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);

    const fileId = uploadedFiles.body.data[0].id;

    const jobResponse = await request(app)
      .post(`${projectRoute}/${project.id}/jobs/zip`)
      .send({ fileIds: [fileId] });

    expect(jobResponse.status).toBe(202);
    expect(jobResponse.body.data.status).toBe('PENDING');

    const response = await request(app).delete(`${projectRoute}/${project.id}/files/${fileId}`);

    expect(response.status).toBe(409);

    const file = await pool.query('SELECT id FROM files WHERE id = $1', [fileId]);

    expect(file.rowCount).toBe(1);
  });

  it('should throw 409, prevent deletion of a file used by a PROCESSING job', async () => {
    const project = await createTestProject();

    const uploadedFiles = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);

    const fileId = uploadedFiles.body.data[0].id;

    const jobResponse = await request(app)
      .post(`${projectRoute}/${project.id}/jobs/zip`)
      .send({ fileIds: [fileId] });

    expect(jobResponse.status).toBe(202);

    const jobId = jobResponse.body.data.id;

    // Simulate the dispatcher claiming this same job.
    await pool.query(
      `UPDATE jobs
       SET status = $1
       WHERE id = $2`,
      ['PROCESSING', jobId],
    );

    const response = await request(app).delete(`${projectRoute}/${project.id}/files/${fileId}`);

    expect(response.status).toBe(409);

    const file = await pool.query('SELECT id FROM files WHERE id = $1', [fileId]);

    expect(file.rowCount).toBe(1);
  });
});

describe(`GET ${filesRoute}/:fileId/download`, () => {
  const downloadUrl = (projectId: string, fileId: string) =>
    `${projectRoute}/${projectId}/files/${fileId}/download`;

  it('should download a file successfully when file exists', async () => {
    const project = await createTestProject();
    const uploadData = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);
    const file = uploadData.body.data[0];

    const response = await request(app)
      .get(downloadUrl(project.id, file.id))
      .buffer(true)
      .parse(binaryParser);

    expect(response.status).toBe(200);
    expect(response.headers['content-disposition']).toContain('attachment');
    expect(response.headers['content-type']).toContain('application/pdf');
    expect(Buffer.isBuffer(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('should return 404 when file does not exist', async () => {
    const project = await createTestProject();

    const response = await request(app).get(downloadUrl(project.id, 'file_nonexistent'));

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('File not found');
  });

  it('should return 403 when file belongs to another project', async () => {
    const project1 = await createTestProject();
    const project2 = await createTestProject();

    const uploadData = await uploadTestFiles(project1.id, ['src/tests/fixtures/sample1.pdf']);
    const file = uploadData.body.data[0];

    const response = await request(app).get(downloadUrl(project2.id, file.id));

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('File does not belong to this project');
  });

  it('should return 500 when physical file is missing', async () => {
    const project = await createTestProject();
    const uploadData = await uploadTestFiles(project.id, ['src/tests/fixtures/sample1.pdf']);
    const file = uploadData.body.data[0];

    // Remove physical file but retain its database record
    await unlink(file.storage_path);

    const response = await request(app).get(downloadUrl(project.id, file.id));

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Stored file is unavailable');
  });

  it('should return 404 when project does not exist', async () => {
    const response = await request(app).get(downloadUrl('proj_nonexistent', 'file_nonexistent'));

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
