import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Tiêu đề không được để trống'),
    content: z.string().optional(),
    published: z.boolean().optional().default(false),
  }),
});

export const updatePostSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    content: z.string().optional(),
    published: z.boolean().optional(),
  }),
});

export const createPostBodySchema = createPostSchema.shape.body;
export const updatePostBodySchema = updatePostSchema.shape.body;
