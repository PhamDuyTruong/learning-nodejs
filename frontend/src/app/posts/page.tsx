'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, type Post } from '@/lib/api';
import { getUserIdFromToken } from '@/lib/auth';

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    setToken(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const t = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const res = await api.posts.list(t ?? undefined);
        if (!cancelled && res.success && res.data) setPosts(res.data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Lỗi tải bài viết');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDelete(id: string) {
    const t = localStorage.getItem('token');
    if (!t) return;
    try {
      await api.posts.delete(t, id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Xóa thất bại');
    }
  }

  return (
    <div className="container">
      <nav className="nav">
        <Link href="/">Trang chủ</Link>
        {token ? (
          <>
            <Link href="/posts/new">Viết bài</Link>
            <button
              className="secondary"
              onClick={() => {
                localStorage.removeItem('token');
                setToken(null);
                window.location.reload();
              }}
            >
              Đăng xuất
            </button>
          </>
        ) : (
          <>
            <Link href="/login">Đăng nhập</Link>
            <Link href="/register">Đăng ký</Link>
          </>
        )}
      </nav>
      <h1>Bài viết</h1>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p style={{ color: '#a1a1aa' }}>Đang tải...</p>
      ) : (
        <>
          {posts.length === 0 ? (
            <p style={{ color: '#a1a1aa' }}>Chưa có bài viết nào.</p>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="card">
                <div className="post-meta">
                  {post.author.name || post.author.email} ·{' '}
                  {new Date(post.createdAt).toLocaleDateString('vi')}
                  {!post.published && ' · Nháp'}
                </div>
                <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{post.title}</h2>
                {post.content && (
                  <p style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>{post.content}</p>
                )}
                {token && post.author.id === getUserIdFromToken(token) && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <button
                      className="danger"
                      style={{ fontSize: '0.8rem' }}
                      onClick={() => handleDelete(post.id)}
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}
