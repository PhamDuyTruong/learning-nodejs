'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function NewPostPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    setToken(t);
    if (!t) router.push('/login');
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.posts.create(token, { title, content: content || undefined, published });
      if (res.success && res.data) {
        router.push('/posts');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tạo bài thất bại');
    } finally {
      setLoading(false);
    }
  }

  if (token === null) return <div className="container">Đang chuyển đến đăng nhập...</div>;

  return (
    <div className="container">
      <nav className="nav">
        <Link href="/">Trang chủ</Link>
        <Link href="/posts">Bài viết</Link>
      </nav>
      <div className="card" style={{ maxWidth: '560px' }}>
        <h1>Viết bài mới</h1>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Tiêu đề</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Tiêu đề bài viết"
          />
          <label>Nội dung (tùy chọn)</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="Nội dung..."
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              style={{ width: 'auto', margin: 0 }}
            />
            Công khai ngay
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Đang lưu...' : 'Đăng bài'}
          </button>
        </form>
      </div>
    </div>
  );
}
