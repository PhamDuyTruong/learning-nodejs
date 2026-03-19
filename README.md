# Fullstack Learn – Ôn tập phỏng vấn Fullstack Developer

Project mẫu dùng **Node.js**, **Express.js**, **Next.js**, **TypeScript** với backend thiết kế theo **MVC**.

## Cấu trúc

```
fullstack-learn/
├── backend/          # Express + TypeScript, MVC
├── frontend/         # Next.js 14 (App Router) + React + TypeScript
├── INTERVIEW_GUIDE.md  # Giải thích kỹ thuật & thư viện cho phỏng vấn
└── README.md
```

## Chạy nhanh

```bash
# Cài dependency
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# Tạo file .env cho backend (xem backend/.env.example)
cp backend/.env.example backend/.env

# Khởi tạo DB (SQLite)
npm run db:push

# Chạy backend (port 4000)
npm run dev:backend

# Chạy frontend (port 3000) - terminal khác
npm run dev:frontend
```

- Frontend: http://localhost:3000  
- Backend API: http://localhost:4000/api  

## Tài liệu phỏng vấn

Xem **[INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)** để hiểu:

- MVC trên Express
- REST API, JWT, middleware
- Validation, error handling
- TypeScript, Prisma, bảo mật cơ bản
