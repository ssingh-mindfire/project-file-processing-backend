import {
  getAllProjects,
  getProjectById,
  createProject,
  type CreateProjectInputDTO,
} from "../repositories/project.repositories.js";
import { AppError } from "../utils/app-error.js";

export const createProjectService = async (input: CreateProjectInputDTO) => {
  return await createProject(input);
};

export const getAllProjectsService = async () => {
  return await getAllProjects();
};

export const getProjectByIdService = async (id: string) => {
  const project = await getProjectById(id);
  if (!project) {
    throw new AppError("Project not found", 404);
  }
  return project;
};
