import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
} from '../repositories/project-repositories.js';
import type { ICreateProjectInput, IProjectUpdate } from '../types/project-type.js';
import { AppError } from '../utils/app-error.js';

export const createProjectService = async (input: ICreateProjectInput) => {
  return await createProject(input);
};

export const getAllProjectsService = async () => {
  return await getAllProjects();
};

export const getProjectByIdService = async (id: string) => {
  const project = await getProjectById(id);
  if (!project) {
    throw new AppError('Project not found', 404);
  }
  return project;
};

export const updateProjectService = async (projectId: string, body: unknown) => {
  if (typeof projectId !== 'string') {
    throw new AppError('Invalid project ID', 400);
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Invalid request body', 400);
  }

  const input = body as Record<string, unknown>;

  const allowedFields = ['name', 'description'];

  if (Object.keys(input).some((key) => !allowedFields.includes(key))) {
    throw new AppError('Invalid update field', 400);
  }

  if (input.name !== undefined) {
    const data: IProjectUpdate = {};

    if (input.name !== undefined) {
      if (typeof input.name !== 'string' || !input.name.trim() || input.name.trim().length > 250) {
        throw new AppError('Invalid project name', 400);
      }

      data.name = input.name.trim();
    }

    if (input.description !== undefined) {
      if (input.description !== null && typeof input.description !== 'string') {
        throw new AppError('Invalid description', 400);
      }

      data.description = input.description;
    }

    if (data.name === undefined && data.description === undefined) {
      throw new AppError('At least one field is required', 400);
    }

    const updated = await updateProject(projectId, data);

    if (!updated) {
      throw new AppError('Project not found', 404);
    }
  }
};
