import { type Request, type Response, type NextFunction } from 'express';
import { AppError } from '../../../../common/errors/AppError';
import { AccountClosedError } from '../../../../domain/errors/AccountClosedError';
import { ZodError } from 'zod';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  console.log(err);
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });

    return;
  }

  if (err instanceof AccountClosedError) {
    res.status(422).json({
      error: err.name,
      message: err.message,
    });

    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
    });

    return;
  }

  res.status(500).json({
    error: 'InternalServerError',
    message: 'Internal server error',
  });
}
