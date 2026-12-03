import type { Request, Response, NextFunction } from 'express';

import {
  getAllProjectsService,
  getProjectByIdService,
  createProjectService,
  updateProjectService,
  deleteProjectService,
} from '../services/project-service.js';
import { AppError } from '../utils/app-error.js';

export const createProjectController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    if (!name) {
      throw new AppError('Please provide valid name value', 400);
    }

    const project = await createProjectService(req.body);
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllProjectsController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const projects = await getAllProjectsService();
    res.status(200).json({
      success: true,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectByIdController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    if (typeof projectId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
      return;
    }
    const project = await getProjectByIdService(projectId);

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProjectController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    if (typeof projectId !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
      return;
    }
    await updateProjectService(projectId, req.body);
    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProjectController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    if (typeof projectId !== 'string') {
      throw new AppError('Invalid project ID', 400);
    }

    await deleteProjectService(projectId);

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
