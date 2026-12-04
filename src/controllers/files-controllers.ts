import { type Request, type Response, type NextFunction } from 'express';
import {
  deletePojectFileService,
  getProjectFilesService,
  uploadFileService,
  downloadFileService,
} from '../services/files-services.js';
import { AppError } from '../utils/app-error.js';
import { rm } from 'node:fs/promises';

export const uploadFileServiceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const files = Array.isArray(req.files) ? req.files : [];

  try {
    const { projectId } = req.params;
    if (typeof projectId !== 'string') {
      throw new AppError('Invalid project ID', 400);
    }

    if (files.length === 0) {
      throw new AppError('Atleast one file is required', 400);
    }

    const records = await uploadFileService(projectId, files);

    res.status(200).json({
      success: true,
      message: 'Files uploaded successfully',
      data: records,
    });
  } catch (error) {
    await Promise.allSettled(files.map((file) => rm(file.path, { force: true })));
    next(error);
  }
};

export const getProjectFilesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { projectId } = req.params;
    if (typeof projectId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
      return;
    }
    const files = await getProjectFilesService(projectId);
    return res.status(200).json({
      success: true,
      data: files,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProjectFileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { projectId, fileId } = req.params;
    if (typeof projectId !== 'string' || typeof fileId != 'string') {
      throw new AppError('Invalid project ID or file ID', 400);
    }
    const result = await deletePojectFileService(projectId, fileId);
    return res.status(200).json({
      success: true,
      message: 'File deleted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const downloadProjectFileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { projectId, fileId } = req.params;

    if (typeof projectId !== 'string' || typeof fileId != 'string') {
      throw new AppError('Invalid project ID or file ID', 400);
    }
    const file = await downloadFileService(projectId, fileId);

    return res.download(
      file.storage_path,
      file.original_name,
      {
        headers: {
          'Content-Type': file.mime_type ?? 'application/octet-stream',
        },
      },
      (error) => {
        if (error) next(error);
      },
    );
  } catch (error) {
    next(error);
  }
};
