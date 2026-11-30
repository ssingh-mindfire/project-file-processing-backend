import { expect, it, describe, vi } from 'vitest';
import { beforeEach } from 'node:test';
import {
  getProjectFiles,
  createFiles,
  deleteFile,
  getFileById,
} from '../../../repositories/files-repositories.js';
import { getProjectByIdService } from '../../../services/project-service.js';
import {
  getProjectFilesService,
  uploadFileService,
  deletePojectFileService,
  downloadFileService,
} from '../../../services/files-services.js';
import { AppError } from '../../../utils/app-error.js';
import { stat } from 'node:fs/promises';

vi.mock('../../../services/project-service.js', () => ({
  getProjectByIdService: vi.fn(),
}));

vi.mock('../../../repositories/files-repositories.js', () => ({
  getProjectFiles: vi.fn(),
  createFiles: vi.fn(),
  deleteFile: vi.fn(),
  getFileById: vi.fn(),
}));

vi.mock('node:fs/promises', () => ({
  stat: vi.fn(),
  rm: vi.fn(),
}));

const projectId = 'project_1';

const project = {
  id: projectId,
  name: 'Project 1',
  description: 'Test project 1',
  filesCount: 1,
  jobsCount: 0,
  createdAt: '2026-11-27T09:21:01.343Z',
};

describe('getProjectFilesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const files = [
    {
      fileId: 'file_id',
      name: 'Download Report.pdf',
      size: 225013,
    },
  ];

  it('return project files if valid Project ID', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);
    vi.mocked(getProjectFiles).mockResolvedValue(files);

    const projectFiles = await getProjectFilesService('project_1');

    expect(getProjectByIdService).toHaveBeenCalledWith('project_1');
    expect(getProjectFiles).toHaveBeenCalledWith('project_1');

    expect(projectFiles).toEqual([
      {
        fileId: 'file_id',
        name: 'Download Report.pdf',
        size: 225013,
      },
    ]);
  });

  it('throws 404 when the project does not exist', async () => {
    vi.mocked(getProjectByIdService).mockRejectedValue(new AppError('Project not found', 404));

    await expect(getProjectFilesService('project_1')).rejects.toMatchObject({
      statusCode: 404,
    });

    expect(getProjectFiles).not.toHaveBeenCalled();
  });

  it('returns [] when the project does not exist', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);
    vi.mocked(getProjectFiles).mockResolvedValue([]);

    const projectFiles = await getProjectFilesService('project_1');

    expect(projectFiles).toEqual([]);

    expect(getProjectFiles).toHaveBeenCalledWith('project_1');
  });
});

describe('uploadFileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const files = [
    {
      originalname: 'File1.pdf',
      filename: 'stored-file1.pdf',
      size: 1024,
      path: 'upload/stored-file1.pdf',
    },
  ] as Express.Multer.File[];

  it('Create file for valid project', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);

    const createdFile = [
      {
        id: 'b4f74102-a5a2-442a-a2f4-a22bb4f08825',
        project_id: projectId,
        original_name: 'File1.pdf',
        stored_name: 'stored-file1.pdf',
        size: '1024',
        storage_path:
          'D:\\assignments\\project-file-processing-backend\\storage\\uploads\\d5ab4988aaee1489ef0ff99dce5eab05',
        file_type: 'UPLOADED',
        mime_type: 'application/pdf',
        checksum: null,
        created_at: '2026-11-30T12:48:28.371Z',
      },
    ];

    vi.mocked(createFiles).mockResolvedValue(createdFile);

    const uploadedFiles = await uploadFileService(projectId, files);

    expect(getProjectByIdService).toHaveBeenCalledWith(projectId);
    expect(createFiles).toHaveBeenCalledWith(projectId, files);

    expect(uploadedFiles).toEqual(createdFile);
  });

  it('throw 400, when no file is provided', async () => {
    await expect(uploadFileService(projectId, [])).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('throw 404, when project is not found', async () => {
    vi.mocked(getProjectByIdService).mockRejectedValue(new AppError('Project not found', 404));

    await expect(uploadFileService(projectId, files)).rejects.toMatchObject({
      statusCode: 404,
    });

    expect(getProjectByIdService).toHaveBeenCalledWith(projectId);

    expect(createFiles).not.toHaveBeenCalled();
  });
});

describe('deletePojectFileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const fileId = 'file_1';

  const fileDeleteReturn = {
    id: fileId,
  };

  it('should delete file when project and files exist', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);
    vi.mocked(deleteFile).mockResolvedValue(fileDeleteReturn);

    const data = await deletePojectFileService(projectId, 'file_1');

    expect(getProjectByIdService).toHaveBeenCalledWith(projectId);
    expect(deleteFile).toHaveBeenCalledWith(projectId, fileId);

    expect(data).toEqual({
      fileId: fileId,
    });
  });

  it('should throw 400 file or project id not provided', async () => {
    await expect(deletePojectFileService(projectId, '')).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('should throw 404 file not found', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);
    vi.mocked(deleteFile).mockRejectedValue(new AppError('File not found', 404));

    await expect(deletePojectFileService(projectId, fileId)).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(getProjectByIdService).toHaveBeenCalledWith(projectId);
    expect(deleteFile).toHaveBeenCalledWith(projectId, fileId);
  });
});

describe('downloadFileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const fileId = 'file_1';

  const file = {
    id: fileId,
    project_id: projectId,
    original_name: 'Sample.jpg',
    storage_path:
      'D:\\assignments\\project-file-processing-backend\\storage\\uploads\\1d2a6e79c990a76f2e44f71dbda5edf8',
    mime_type: 'image/jpeg',
    size: '244500',
    file_type: 'UPLOADED',
  };

  it('should return file when project and file both exists', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);
    vi.mocked(getFileById).mockResolvedValue(file);
    vi.mocked(stat).mockResolvedValue({
      isFile: () => true,
    } as Awaited<ReturnType<typeof stat>>);

    const result = await downloadFileService(projectId, fileId);

    expect(getProjectByIdService).toHaveBeenCalledWith(projectId);
    expect(getFileById).toHaveBeenCalledWith(fileId);
    expect(stat).toHaveBeenCalledWith(file.storage_path);
    expect(result).toEqual(file);
  });

  it('throw 403,  when file does not belongs to project ', async () => {
    vi.mocked(getProjectByIdService).mockResolvedValue(project);

    vi.mocked(getFileById).mockResolvedValue({ ...file, project_id: 'project_2' });

    await expect(downloadFileService(projectId, fileId)).rejects.toMatchObject({
      statusCode: 403,
    });

    expect(getProjectByIdService).toHaveBeenCalledWith(projectId);
    expect(getFileById).toHaveBeenCalledWith(fileId);
    expect(stat).not.toHaveBeenCalled();
  });
});
