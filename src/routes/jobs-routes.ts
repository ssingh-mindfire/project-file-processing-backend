import { Router } from 'express';
// import { createZipJobController, getJobController } from '../controllers/job-controllers.js';

import { validateProject } from '../middleware/validate-project.js';
import { createZipJobController, getJobController } from '../controllers/jobs-controllers.js';

const jobRouter = Router({ mergeParams: true });

jobRouter.use(validateProject);

jobRouter.post('/zip', createZipJobController);
jobRouter.get('/:jobId', getJobController);

export default jobRouter;
