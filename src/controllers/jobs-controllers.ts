import type { Request, Response, NextFunction } from 'express';
import { createZipJobService, getJobService } from '../services/jobs-services.js';
import { AppError } from '../utils/app-error.js';

export const createZipJobController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { fileIds } = req.body ?? {};
    if (typeof projectId !== 'string') {
      throw new AppError('Invalid project ID', 400);
    }

    const job = await createZipJobService(projectId, fileIds);
    res.status(202).json({
      success: true,
      message: 'ZIP job created successfully',
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

export const getJobController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId, jobId } = req.params;
    if (typeof projectId !== 'string') {
      throw new AppError('Invalid project ID', 400);
    }
    if (typeof jobId !== 'string') {
      throw new AppError('Invalid job ID', 400);
    }

    const job = await getJobService(projectId, jobId);

    return res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};
