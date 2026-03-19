import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
    name: z.string().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(1, 'Nhập mật khẩu'),
  }),
});

// Cho middleware validate(body)
export const registerBodySchema = registerSchema.shape.body;
export const loginBodySchema = loginSchema.shape.body;
