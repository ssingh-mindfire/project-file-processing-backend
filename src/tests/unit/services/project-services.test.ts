import { vi, describe, expect, it, beforeEach } from 'vitest';
import {
  createProject,
  deleteProject,
  getAllProjects,
  updateProject,
  getProjectById,
} from '../../../repositories/project-repositories.js';
import {
  createProjectService,
  getAllProjectsService,
  getProjectByIdService,
  updateProjectService,
  deleteProjectService,
} from '../../../services/project-service.js';
import type { ICreateProjectInput } from '../../../types/project-type.js';
import { AppError } from '../../../utils/app-error.js';

vi.mock('../../../repositories/project-repositories.ts', () => ({
  createProject: vi.fn(),
  getProjectById: vi.fn(),
  getAllProjects: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

const projectId = 'proj_97d48b7b-6aaa-459c-8488-1f55298428fc';

const input: ICreateProjectInput = {
  name: 'Project wedding',
  description: 'Test project wedding',
};

const project = {
  id: projectId,
  name: 'Project wedding',
  description: 'Test project wedding',
  filesCount: 0,
  jobsCount: 0,
  created_at: '2026-11-30T17:59:09.261Z',
};

describe('createProject', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createProjectReturn = {
    id: projectId,
    name: project.name,
    description: project.description,
    created_at: project.created_at,
  };

  it('should create project when valid name and description input are provided', async () => {
    vi.mocked(createProject).mockResolvedValue(createProjectReturn);

    const result = await createProjectService(input);

    expect(result).toEqual(createProjectReturn);
    expect(createProject).toHaveBeenCalledWith(input);
    expect(createProject).toHaveBeenCalledWith(input);
  });

  it('should return 400, when valid name or description is not provided', async () => {
    await expect(
      createProjectService({ name: '', description: null } as ICreateProjectInput),
    ).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(createProject).not.toHaveBeenCalled();
  });
});

describe('getProjectById', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return project details when project Id is valid', async () => {
    vi.mocked(getProjectById).mockResolvedValue(project);

    const result = await getProjectByIdService(projectId);

    expect(result).toEqual(project);
    expect(getProjectById).toHaveBeenCalledWith(projectId);
  });

  it('thorow 404 project not found', async () => {
    vi.mocked(getProjectById).mockRejectedValue(new AppError('Project not found', 404));

    await expect(getProjectByIdService(projectId)).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(getProjectById).toHaveBeenCalledWith(projectId);
  });
});

describe('getAllProjects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return all project when projects present', async () => {
    vi.mocked(getAllProjects).mockResolvedValue([project]);
    const result = await getAllProjectsService();

    expect(result).toEqual([project]);
  });

  it('should return [] when there is no project present', async () => {
    vi.mocked(getAllProjects).mockResolvedValue([]);
    const result = await getAllProjectsService();

    expect(result).toEqual([]);
  });
});

describe('updateProject', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update project when name or description both provided and valid project ID', async () => {
    vi.mocked(updateProject).mockResolvedValue(true);

    await updateProjectService(projectId, { name: 'new name' });
    expect(updateProject).toHaveBeenCalledWith(projectId, { name: 'new name' });
  });

  it('throw 400 when body is empty', async () => {
    await expect(updateProjectService(projectId, {})).rejects.toMatchObject({
      statusCode: 400,
    });

    expect(updateProject).not.toHaveBeenCalled();
  });
});

describe('deleteProjectService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete project when valid ID of project provided', async () => {
    vi.mocked(deleteProject).mockResolvedValue([]);

    await deleteProjectService(projectId);
    expect(deleteProject).toHaveBeenCalledWith(projectId);
  });

  it('should throw 400 when invalid ID of project provided', async () => {
    vi.mocked(deleteProject).mockRejectedValue(new AppError('Project not found', 400));

    await expect(deleteProjectService(projectId)).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('should throw 409 when project have active jobs', async () => {
    vi.mocked(deleteProject).mockRejectedValue(
      new AppError('Cannot delete project with active jobs', 409),
    );

    await expect(deleteProjectService(projectId)).rejects.toMatchObject({
      statusCode: 409,
    });
  });
});
