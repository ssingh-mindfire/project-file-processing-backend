import { Router } from 'express';
import {
  getProjectFilesController,
  uploadFileServiceController,
  deleteProjectFileController,
  downloadProjectFileController,
} from '../controllers/files-controllers.js';
import { validateProject } from '../middleware/validate-project.js';
import multer from 'multer';
import path from 'path';

const upload = multer({
  dest: path.resolve(process.cwd(), 'storage', 'uploads'),
  limits: {
    files: 10,
    fileSize: 10 * 1024 * 1024,
  },
});

const filesRouter = Router({ mergeParams: true });

filesRouter.get('/', getProjectFilesController);
filesRouter.post('/', validateProject, upload.array('files', 10), uploadFileServiceController);
filesRouter.delete('/:fileId', deleteProjectFileController);
filesRouter.get('/:fileId/download', downloadProjectFileController);

export default filesRouter;
