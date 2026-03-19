import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container">
      <h1>Fullstack Learn</h1>
      <p style={{ marginBottom: '1rem', color: '#a1a1aa' }}>
        Project ôn tập phỏng vấn: Node.js, Express (MVC), Next.js, TypeScript.
      </p>
      <nav className="nav">
        <Link href="/login">Đăng nhập</Link>
        <Link href="/register">Đăng ký</Link>
        <Link href="/posts">Bài viết</Link>
      </nav>
    </div>
  );
}
