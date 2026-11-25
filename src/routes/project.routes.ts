import { Router } from "express";

import {
  getAllProjectsController,
  getProjectByIdController,
  createProjectController,
} from "../controllers/project.controllers.js";

const router = Router();

router.post("/", createProjectController);
router.get("/", getAllProjectsController);
router.get("/:projectId", getProjectByIdController);

export default router;
