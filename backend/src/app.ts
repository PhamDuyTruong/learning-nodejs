/**
 * Express App - Gắn middleware và routes
 * Phỏng vấn: Thứ tự middleware quan trọng (cors → json → routes → error)
 */
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Security headers (Helmet)
app.use(helmet());

// CORS - cho frontend (Next.js) gọi API
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  })
);

// Rate limiting - chống brute force / DDoS nhẹ
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 100, // tối đa 100 request/IP
    message: { success: false, message: 'Quá nhiều request, thử lại sau.' },
  })
);

app.use(express.json());

// API routes (prefix /api được gắn ở index.ts)
app.use('/api', routes);

// 404
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Not Found' });
});

// Error handler phải ở cuối
app.use(errorHandler);

export default app;
