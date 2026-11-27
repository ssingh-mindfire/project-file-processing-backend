import { Router } from 'express';
import {
  getAllProjectsController,
  getProjectByIdController,
  createProjectController,
  updateProjectController,
  deleteProjectController,
} from '../controllers/project-controllers.js';

import filesRouter from './files-routes.js';
import jobRouter from './jobs-routes.js';

const projectRouter = Router();

projectRouter.get('/', getAllProjectsController);
projectRouter.post('/', createProjectController);
projectRouter.get('/:projectId', getProjectByIdController);
projectRouter.patch('/:projectId', updateProjectController);
projectRouter.delete('/:projectId', deleteProjectController);

projectRouter.use('/:projectId/files', filesRouter);

projectRouter.use('/:projectId/jobs', jobRouter);

export default projectRouter;
