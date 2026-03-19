/**
 * API client - Gọi backend từ Next.js (phỏng vấn: fetch, token trong header)
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  user?: T;
  data?: T;
  token?: string;
  errors?: { path: string; message: string }[];
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<ApiResponse<T>> {
  const { token, ...init } = options;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json.message ?? json.errors?.[0]?.message ?? 'Request failed');
  }
  return json as ApiResponse<T>;
}

export const api = {
  auth: {
    register: (body: { email: string; password: string; name?: string }) =>
      request<{ id: string; email: string; name: string | null }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      request<{ id: string; email: string; name: string | null }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: (token: string) =>
      request<{ id: string; email: string; name: string | null }>('/auth/me', { token }),
  },
  posts: {
    list: (token?: string, published?: string) =>
      request<Post[]>(`/posts${published ? `?published=${published}` : ''}`, { token }),
    get: (id: string, token?: string) => request<Post>(`/posts/${id}`, { token }),
    create: (token: string, body: { title: string; content?: string; published?: boolean }) =>
      request<Post>('/posts', { method: 'POST', body: JSON.stringify(body), token }),
    update: (
      token: string,
      id: string,
      body: { title?: string; content?: string; published?: boolean }
    ) => request<Post>(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(body), token }),
    delete: (token: string, id: string) =>
      request<unknown>(`/posts/${id}`, { method: 'DELETE', token }),
  },
};

export interface User {
  id: string;
  email: string;
  name: string | null;
}

export interface Post {
  id: string;
  title: string;
  content: string | null;
  published: boolean;
  authorId: string;
  author: User;
  createdAt: string;
  updatedAt: string;
}
