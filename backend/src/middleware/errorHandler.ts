/**
 * Middleware xử lý lỗi tập trung (Centralized Error Handling)
 * Phỏng vấn: Express error middleware có 4 tham số (err, req, res, next)
 */
import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Lỗi validation Zod → 400
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
    return;
  }

  // Lỗi ứng dụng (AppError)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  // Lỗi không mong đợi → 500, không leak chi tiết trong production
  console.error(err);
  const message =
    process.env.NODE_ENV === 'production' ? 'Internal server error' : (err as Error).message;
  res.status(500).json({ success: false, message });
}
