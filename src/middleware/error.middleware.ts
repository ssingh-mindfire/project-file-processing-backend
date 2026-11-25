import type { Request, Response, NextFunction } from "express";

import { AppError } from "../utils/app-error.js";

export const errorMiddleWare = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log(error);

  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const errorMessage =
    error instanceof AppError ? error.message : "Internal server error!";

  res.status(statusCode).json({
    success: false,
    message: errorMessage,
  });
};
