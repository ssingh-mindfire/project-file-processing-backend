import { Router } from 'express';
import multer from 'multer';

import {
  getAllProjectsController,
  getProjectByIdController,
  createProjectController,
} from '../controllers/project-controllers.js';
import {
  deleteProjectFileController,
  getProjectFilesController,
  uploadFileServiceController,
} from '../controllers/files-controllers.js';
import { validateProject } from '../middleware/validate-project.js';
import path from 'node:path';

const upload = multer({
  dest: path.resolve(process.cwd(), 'storage', 'uploads'),
  limits: {
    files: 10,
    fileSize: 10 * 1024 * 1024,
  },
});

const router = Router();

router.post('/', createProjectController);
router.get('/', getAllProjectsController);
router.get('/:projectId', getProjectByIdController);
router.get('/:projectId/files', getProjectFilesController);
router.post(
  '/:projectId/files',
  validateProject,
  upload.array('files', 10),
  uploadFileServiceController,
);
router.delete('/:projectId/files/:fileId', deleteProjectFileController);

export default router;
