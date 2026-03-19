/**
 * MVC - CONTROLLER: CRUD Post (chỉ user đã đăng nhập mới tạo/sửa/xóa)
 */
import type { Response, NextFunction } from 'express';
import { prisma } from '../models/index.js';
import { AppError } from '../middleware/errorHandler.js';
import type { AuthRequest } from '../middleware/auth.js';

export async function listPosts(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const published = req.query.published as string | undefined;
    const where =
      published === 'true' ? { published: true } : published === 'false' ? { published: false } : {};
    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { author: { select: { id: true, email: true, name: true } } },
    });
    res.json({ success: true, data: posts });
  } catch (e) {
    next(e);
  }
}

export async function getPost(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({
      where: { id },
      include: { author: { select: { id: true, email: true, name: true } } },
    });
    if (!post) {
      next(new AppError(404, 'Không tìm thấy bài viết'));
      return;
    }
    res.json({ success: true, data: post });
  } catch (e) {
    next(e);
  }
}

export async function createPost(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError(401, 'Cần đăng nhập'));
      return;
    }
    const { title, content, published } = req.body as {
      title: string;
      content?: string;
      published?: boolean;
    };
    const post = await prisma.post.create({
      data: {
        title,
        content: content ?? null,
        published: published ?? false,
        authorId: req.user.id,
      },
      include: { author: { select: { id: true, email: true, name: true } } },
    });
    res.status(201).json({ success: true, data: post });
  } catch (e) {
    next(e);
  }
}

export async function updatePost(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError(401, 'Cần đăng nhập'));
      return;
    }
    const { id } = req.params;
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      next(new AppError(404, 'Không tìm thấy bài viết'));
      return;
    }
    if (existing.authorId !== req.user.id) {
      next(new AppError(403, 'Không có quyền sửa bài viết này'));
      return;
    }
    const { title, content, published } = req.body as {
      title?: string;
      content?: string;
      published?: boolean;
    };
    const post = await prisma.post.update({
      where: { id },
      data: { title, content, published },
      include: { author: { select: { id: true, email: true, name: true } } },
    });
    res.json({ success: true, data: post });
  } catch (e) {
    next(e);
  }
}

export async function deletePost(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError(401, 'Cần đăng nhập'));
      return;
    }
    const { id } = req.params;
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      next(new AppError(404, 'Không tìm thấy bài viết'));
      return;
    }
    if (existing.authorId !== req.user.id) {
      next(new AppError(403, 'Không có quyền xóa bài viết này'));
      return;
    }
    await prisma.post.delete({ where: { id } });
    res.json({ success: true, message: 'Đã xóa bài viết' });
  } catch (e) {
    next(e);
  }
}
