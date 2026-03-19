# Hướng dẫn ôn tập phỏng vấn Fullstack Developer

Tài liệu giải thích các kỹ thuật và thư viện dùng trong project này, giúp bạn trả lời phỏng vấn rõ ràng.

---

## 1. Kiến trúc Backend: MVC

**MVC** = Model – View – Controller. Trong API (không có HTML), “View” thường là **response JSON**; **Routes** đóng vai trò map URL → Controller.

| Thành phần | Trong project | Nhiệm vụ |
|------------|----------------|----------|
| **Model** | Prisma schema + `prisma` client trong `src/models/` | Định nghĩa cấu trúc dữ liệu, truy vấn DB. Không chứa logic HTTP. |
| **View** | JSON trả về từ API | “View” = dữ liệu trả về cho client (REST API). |
| **Controller** | `src/controllers/*.ts` | Nhận request, gọi Model/Service, trả response. Không gọi DB trực tiếp trong route. |
| **Routes** | `src/routes/*.ts` | Map URL + method → Controller; gắn middleware (auth, validate). |

**Câu hỏi phỏng vấn thường gặp:** “MVC là gì? Trong API thì View là gì?” → Model = dữ liệu/DB, Controller = xử lý request/response, View trong API = response (JSON).

---

## 2. Node.js & Express

- **Node.js**: chạy JavaScript/TypeScript trên server, non-blocking I/O, single thread + event loop.
- **Express**: framework HTTP cho Node, cung cấp routing, middleware, dễ gắn thêm auth, validation, error handler.

**Cấu trúc điển hình:**

```
request → middleware (cors, json, rate limit) → route → controller → model (DB) → response
                                                    ↓
                                            error middleware (nếu có lỗi)
```

**Thư viện dùng trong project:**

- `express`: routing, middleware, `app.use`, `Router`.
- `cors`: cho phép frontend (ví dụ Next.js ở port 3000) gọi API (port 4000).
- `helmet`: thêm HTTP security headers.
- `express-rate-limit`: giới hạn số request theo IP (chống brute force / DDoS nhẹ).

---

## 3. TypeScript

- **Strict mode**: bật trong `tsconfig.json` (`"strict": true`) để type-safe, ít lỗi runtime.
- **Interface vs type**: dùng để mô tả shape của object (request body, response, user, post).
- **Generic**: dùng trong `ApiResponse<T>`, `validate(schema)` để tái sử dụng code type-safe.

**Trong phỏng vấn:** “Lợi ích TypeScript?” → Catch lỗi sớm khi viết code, refactor an toàn hơn, API và frontend đồng bộ kiểu dữ liệu.

---

## 4. Prisma (ORM)

- **ORM** = Object-Relational Mapping: thao tác DB qua object (TypeScript), không viết SQL tay (vẫn có thể dùng raw query nếu cần).
- **Prisma**: schema trong `schema.prisma`, chạy `prisma db push` hoặc `migrate` để tạo/cập nhật bảng; dùng `PrismaClient` để query.

**Câu hỏi thường gặp:** “ORM là gì? So sánh Prisma với TypeORM?” → ORM giúp type-safe, dễ đổi DB; Prisma có schema rõ ràng, migration tốt, TypeScript generated client mạnh.

---

## 5. Xác thực (Authentication) – JWT

- **JWT** (JSON Web Token): chuỗi mã hóa chứa payload (ví dụ `userId`, `email`), ký bằng secret. Client gửi trong header `Authorization: Bearer <token>`.
- **Luồng:** Đăng nhập → server kiểm tra email/password → trả token → client lưu (localStorage/cookie) → mỗi request kèm token → middleware verify token và gắn `req.user`.

**Thư viện:**

- `jsonwebtoken`: `jwt.sign()` tạo token, `jwt.verify()` kiểm tra và decode.
- `bcryptjs`: hash mật khẩu (`bcrypt.hash`) và so sánh khi đăng nhập (`bcrypt.compare`). Không lưu plain text password.

**Phỏng vấn:** “JWT lưu ở đâu? Rủi ro?” → Có thể lưu localStorage (dễ bị XSS) hoặc httpOnly cookie (an toàn hơn với XSS). Cần HTTPS và bảo vệ secret ở server.

---

## 6. Middleware

**Middleware** trong Express: hàm có dạng `(req, res, next) => void`. Chạy theo thứ tự; gọi `next()` để chuyển sang middleware hoặc route tiếp theo; gọi `next(err)` để chuyển sang error handler.

**Các middleware trong project:**

- **authMiddleware**: đọc `Authorization` header, verify JWT, gắn `req.user`. Route cần đăng nhập thì gắn middleware này.
- **validate(schema)**: validate `req.body` / `req.query` bằng Zod; nếu lỗi thì `next(zodError)` → error handler trả 400.
- **errorHandler**: middleware 4 tham số `(err, req, res, next)`. Xử lý `ZodError`, `AppError`, và lỗi không mong đợi (500); trả JSON thống nhất.

**Phỏng vấn:** “Thứ tự middleware quan trọng không?” → Có. Ví dụ: CORS → body parser → routes → 404 handler → error handler (luôn cuối).

---

## 7. Validation – Zod

- **Zod**: thư viện validate + infer type từ schema. Dùng cho input (body, query) để tránh dữ liệu sai hoặc thiếu.
- **Cách dùng:** Định nghĩa schema (ví dụ `z.object({ email: z.string().email(), password: z.string().min(6) })`), gọi `schema.safeParse(data)`; nếu fail thì trả lỗi chi tiết, dùng trong middleware validate và error handler.

**So sánh nhanh:** Joi cũng dùng cho validation; Zod tích hợp TypeScript tốt (infer type), API gọn, phù hợp với TypeScript-first.

---

## 8. Xử lý lỗi tập trung (Centralized Error Handling)

- **AppError**: class custom với `statusCode` và `message`; dùng cho lỗi “nghiệp vụ” (401, 403, 404, 409).
- **Error handler middleware**: bắt mọi `next(err)`. Phân biệt:
  - `ZodError` → 400 + danh sách lỗi validation.
  - `AppError` → trả đúng statusCode và message.
  - Lỗi khác → 500; production không trả stack trace ra ngoài.

**Phỏng vấn:** “Cách tổ chức xử lý lỗi?” → Một middleware error cuối cùng; controller chỉ `next(new AppError(...))` hoặc `next(err)`; không gọi `res.status()` nhiều nơi cho lỗi.

---

## 9. REST API

- **REST**: resource-oriented; URL là danh từ (noun), HTTP method thể hiện hành động (GET = đọc, POST = tạo, PATCH/PUT = cập nhật, DELETE = xóa).
- **Ví dụ trong project:**
  - `GET /api/posts` – danh sách bài viết
  - `GET /api/posts/:id` – chi tiết một bài
  - `POST /api/posts` – tạo bài (cần auth)
  - `PATCH /api/posts/:id` – cập nhật (cần auth + author)
  - `DELETE /api/posts/:id` – xóa (cần auth + author)

**Status code thường dùng:** 200 OK, 201 Created, 400 Bad Request (validation), 401 Unauthorized (chưa đăng nhập/token sai), 403 Forbidden (không có quyền), 404 Not Found, 409 Conflict (trùng email), 500 Internal Server Error.

---

## 10. Next.js (Frontend)

- **Next.js**: framework React với SSR/SSG, file-based routing, API routes (nếu cần).
- **App Router** (thư mục `app/`): mỗi folder = segment route; `page.tsx` = UI của route đó; `layout.tsx` bọc nhiều page.
- **Client vs Server:** Component mặc định là Server Component; cần `'use client'` khi dùng useState, useEffect, event handler (onClick, onSubmit).
- **Environment:** Biến `NEXT_PUBLIC_*` được expose ra browser; dùng cho API URL (`NEXT_PUBLIC_API_URL`).

**Phỏng vấn:** “Next.js khác gì Create React App?” → SSR/SSG, routing theo file, tích hợp API, image optimization, dễ deploy (Vercel).

---

## 11. Bảo mật cơ bản

- **Mật khẩu:** chỉ lưu bản hash (bcrypt), không lưu plain text.
- **JWT secret:** dùng biến môi trường, không commit vào git; production dùng secret mạnh.
- **Helmet:** thêm header bảo mật (X-Content-Type-Options, X-Frame-Options, v.v.).
- **Rate limit:** giới hạn request theo IP.
- **CORS:** chỉ cho phép origin frontend cần thiết (ví dụ `http://localhost:3000` khi dev).
- **Validation:** luôn validate input (Zod) để tránh dữ liệu sai và một số kiểu tấn công.

---

## 12. Biến môi trường

- **Backend:** `dotenv` load `.env`; không commit `.env`, chỉ commit `.env.example` với key mẫu.
- **Validate env:** dùng Zod parse `process.env` khi khởi động để thiếu/sai key thì fail sớm (như trong `src/config/env.ts`).
- **Frontend:** chỉ dùng biến có prefix `NEXT_PUBLIC_` cho phía client.

---

## Tóm tắt thư viện chính

| Thư viện | Vai trò |
|----------|--------|
| **express** | HTTP server, routing, middleware |
| **prisma** + **@prisma/client** | ORM, schema, query DB |
| **zod** | Validation + type inference |
| **jsonwebtoken** | Tạo và verify JWT |
| **bcryptjs** | Hash và so sánh mật khẩu |
| **cors** | Cho phép frontend gọi API |
| **helmet** | Security headers |
| **express-rate-limit** | Giới hạn request theo IP |
| **dotenv** | Load `.env` |
| **Next.js** | React framework, routing, SSR |

---

## Câu hỏi phỏng vấn + Câu trả lời mẫu

### Backend & Node.js

**Q: Event loop trong Node.js hoạt động thế nào?**  
**A:** Node chạy single thread. Event loop xử lý các task bất đồng bộ: khi I/O (DB, file, HTTP) hoàn thành, callback được đưa vào queue và chạy khi call stack rỗng. Giúp xử lý nhiều request đồng thời mà không block.

**Q: Middleware trong Express là gì? Thứ tự có quan trọng không?**  
**A:** Middleware là hàm `(req, res, next)`. Request đi qua lần lượt; gọi `next()` để chuyển sang middleware/route tiếp theo. Thứ tự rất quan trọng: ví dụ CORS và `express.json()` nên đặt trước routes, error handler (4 tham số) phải đặt cuối.

**Q: So sánh Session và JWT?**  
**A:** Session lưu trên server (hoặc Redis), client chỉ giữ session ID (cookie). JWT chứa payload + chữ ký, client lưu token và gửi mỗi request. JWT không cần lưu state ở server, dễ scale ngang; session dễ revoke hơn (xóa session là hết). JWT cần bảo vệ (HTTPS, không để lộ secret).

**Q: REST và GraphQL khác nhau thế nào?**  
**A:** REST: nhiều endpoint theo resource (GET /users, GET /users/1), client nhận đúng format server định sẵn. GraphQL: một endpoint, client gửi query chỉ định đúng field cần; linh hoạt hơn, giảm over/under-fetching. REST đơn giản, dễ cache; GraphQL phù hợp khi client cần dữ liệu phức tạp, biến đổi nhiều.

### TypeScript & Database

**Q: Lợi ích của TypeScript so với JavaScript?**  
**A:** Bắt lỗi sớm lúc compile, refactor an toàn hơn, IDE gợi ý tốt, code tự document qua type. Trong API giúp request/response và DB schema đồng bộ kiểu, ít lỗi runtime.

**Q: ORM là gì? Khi nào dùng raw query?**  
**A:** ORM map bảng DB thành object trong code, thao tác qua method (find, create, update). Dùng ORM cho CRUD thông thường, type-safe, dễ đổi DB. Raw query khi query phức tạp (aggregate, join nhiều, tối ưu hiệu năng) hoặc ORM không hỗ trợ tốt.

**Q: Migration là gì?**  
**A:** Migration là file mô tả thay đổi schema DB (tạo/sửa/xóa bảng, cột) theo version. Chạy migration để cập nhật DB đồng bộ với code, có thể rollback. Prisma có `migrate`; `db push` đơn giản hơn cho prototype.

### Frontend & Next.js

**Q: Server Component và Client Component trong Next.js khác nhau thế nào?**  
**A:** Server Component mặc định: render trên server, không gửi JS cho component đó, có thể fetch data trực tiếp. Client Component (`'use client'`): chạy trên browser, dùng được useState, useEffect, event handler. Dùng Client khi cần tương tác hoặc hook React.

**Q: SSR, SSG, CSR là gì?**  
**A:** SSR (Server-Side Rendering): mỗi request server render HTML rồi gửi. SSG (Static): khi build render sẵn HTML. CSR (Client-Side): server gửi HTML/JS, browser chạy JS rồi render. Next.js hỗ trợ cả ba; App Router mặc định component là Server.

**Q: CORS là gì? Tại sao cần cấu hình?**  
**A:** CORS (Cross-Origin Resource Sharing): trình duyệt chặn request từ domain A sang domain B trừ khi server B trả header cho phép. Frontend (localhost:3000) gọi API (localhost:4000) là khác origin nên cần backend set `Access-Control-Allow-Origin` (hoặc dùng thư viện `cors`).

### Bảo mật & Best practice

**Q: Tại sao không lưu mật khẩu plain text?**  
**A:** Nếu DB lộ, attacker có ngay mật khẩu. Hash (bcrypt) one-way: chỉ lưu hash, đăng nhập so sánh bằng `compare`. Cần salt (bcrypt tự làm) để cùng mật khẩu không cho cùng hash.

**Q: XSS và CSRF là gì? Cách giảm thiểu?**  
**A:** XSS: inject script vào trang, chạy trên browser nạn nhân. Giảm: escape output, CSP, httpOnly cookie (token không đọc được bằng JS). CSRF: site ác gửi request thay user đã đăng nhập. Giảm: CSRF token, SameSite cookie, kiểm tra origin.

**Q: Bạn tổ chức xử lý lỗi trong API thế nào?**  
**A:** Một middleware error cuối cùng (4 tham số). Controller gọi `next(err)` hoặc `next(new AppError(404, 'Not found'))`. Middleware phân biệt ZodError → 400, AppError → status tương ứng, lỗi khác → 500; production không trả stack trace ra ngoài.

Chúc bạn ôn tập hiệu quả và phỏng vấn thành công.
