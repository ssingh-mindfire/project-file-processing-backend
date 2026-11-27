import { Router } from 'express';
import {
  getAllProjectsController,
  getProjectByIdController,
  createProjectController,
  updateProjectController,
} from '../controllers/project-controllers.js';

import filesRouter from './files-routes.js';
import jobRouter from './jobs-routes.js';

const projectRouter = Router();

projectRouter.post('/', createProjectController);
projectRouter.get('/', getAllProjectsController);
projectRouter.get('/:projectId', getProjectByIdController);
projectRouter.patch('/:projectId', updateProjectController);

projectRouter.use('/:projectId/files', filesRouter);

projectRouter.use('/:projectId/jobs', jobRouter);

export default projectRouter;
