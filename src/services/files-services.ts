import { rm, stat } from 'node:fs/promises';
import {
  createFiles,
  deleteFile,
  getFileById,
  getProjectFiles,
} from '../repositories/files-repositories.js';
import { getProjectById } from '../repositories/project-repositories.js';
import { AppError } from '../utils/app-error.js';
import { getProjectByIdService } from './project-service.js';

export const uploadFileService = async (proejctId: string, files: Express.Multer.File[]) => {
  if (files.length === 0) {
    throw new AppError('At least one file is required', 400);
  }

  await getProjectById(proejctId);

  return await createFiles(proejctId, files);
};

export const getProjectFilesService = async (projectId: string) => {
  await getProjectByIdService(projectId);
  return await getProjectFiles(projectId);
};

export const deletePojectFileService = async (projectId: string, fileId: string) => {
  if (!projectId.trim() || !fileId?.trim()) {
    throw new AppError('Invalid project ID or file ID', 400);
  }
  await getProjectByIdService(projectId);

  const file = await deleteFile(projectId, fileId);
  if (!file) {
    throw new AppError('File not found', 404);
  }
  try {
    await rm(file.storage_path, { force: true });
  } catch (error) {
    console.error('File cleanup failed', {
      projectId,
      fileId,
      storagePath: file.storage_path,
      error,
    });
  }

  return { fileId: file.id };
};

export const downloadFileService = async (projectId: string, fileId: string) => {
  if (!projectId.trim() || !fileId?.trim()) {
    throw new AppError('Invalid project ID or file ID', 400);
  }
  await getProjectByIdService(projectId);
  const file = await getFileById(fileId);

  if (!file) {
    throw new AppError('File not found', 404);
  }

  if (file.project_id !== projectId) {
    throw new AppError('File does not belong to this project', 403);
  }

  try {
    const info = await stat(file.storage_path);

    if (!info.isFile()) {
      throw new AppError('Stored file is unavailable', 500);
    }
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new AppError('Stored file is unavailable', 500);
    }

    throw error;
  }

  return file;
};
