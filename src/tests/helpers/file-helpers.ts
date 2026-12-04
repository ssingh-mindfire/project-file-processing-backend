import request from 'supertest';
import app from '../../app.js';
import { projectRoute } from './project-helpers.js';
import type { Response } from 'superagent';

export const filesRoute = `${projectRoute}/:projectId/files`;

export const uploadTestFiles = async (projectId: string, filesPaths: string[]) => {
  const req = request(app).post(filesRoute.replace(':projectId', projectId));

  for (const filePath of filesPaths) {
    req.attach('files', filePath);
  }
  return req;
};

export const binaryParser = (
  res: Response,
  callback: (error: Error | null, body: Buffer) => void,
) => {
  const chunks: Buffer[] = [];

  res.on('data', (chunk: Buffer) => {
    chunks.push(Buffer.from(chunk));
  });

  res.on('end', () => {
    callback(null, Buffer.concat(chunks));
  });

  res.on('error', (error: Error) => {
    callback(error, Buffer.alloc(0));
  });
};
