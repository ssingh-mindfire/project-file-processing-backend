import { rm } from 'node:fs/promises';
import { createFiles, deleteFile, getProjectFiles } from '../repositories/files-repositories.js';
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
