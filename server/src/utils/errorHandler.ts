/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from "express";
import { logger } from "./logger.js";

export class AppError extends Error {
  public statusCode: number;
  public errorCode: string;

  constructor(message: string, statusCode: number = 500, errorCode: string = "INTERNAL_SERVER_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Express Global Error Handling Middleware
 */
export function globalErrorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const status = err.statusCode || 500;
  const code = err.errorCode || "UNEXPECTED_PIPELINE_ERROR";
  const message = err.message || "An unhandled engine exception occurred.";

  logger.error(
    "GLOBAL_EXPRESS",
    `Error on ${req.method} ${req.originalUrl} - Code: ${code} - Msg: ${message}`,
    err.stack
  );

  // Safeguard: omit stack trace in production environments
  const stack = process.env.NODE_ENV === "production" ? undefined : err.stack;

  res.status(status).json({
    success: false,
    error: {
      status,
      code,
      message,
      stack,
    },
  });
}
