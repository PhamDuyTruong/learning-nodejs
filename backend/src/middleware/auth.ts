/**
 * Middleware xác thực JWT (Authentication)
 * Phỏng vấn: Bearer token, attach user vào req để controller dùng
 */
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';
import { prisma } from '../models/index.js';

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export async function authMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next(new AppError(401, 'Token không hợp lệ hoặc thiếu'));
    return;
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true },
    });
    if (!user) {
      next(new AppError(401, 'Người dùng không tồn tại'));
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new AppError(401, 'Token không hợp lệ hoặc hết hạn'));
  }
}
