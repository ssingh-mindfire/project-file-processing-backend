import {
  getAllProjects,
  getProjectById,
  createProject,
} from '../repositories/project-repositories.js';
import type { ICreateProjectInput } from '../types/project-type.js';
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
