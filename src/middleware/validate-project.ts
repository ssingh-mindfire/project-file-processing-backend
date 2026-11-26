import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error.js';
import { getProjectByIdService } from '../services/project-service.js';

export const validateProject = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    console.log('Params:', req.params);
    console.log('Project ID:', req.params.projectId);
    const { projectId } = req.params;
    if (typeof projectId !== 'string' || !projectId.trim()) {
      throw new AppError('Invalid project ID', 400);
    }

    await getProjectByIdService(projectId);

    next();
  } catch (error) {
    next(error);
  }
};
