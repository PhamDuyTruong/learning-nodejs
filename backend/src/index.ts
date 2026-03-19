/**
 * Entry point - Khởi động server
 * Phỏng vấn: env config, graceful listen
 */
import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.PORT, () => {
  console.log(`[${env.NODE_ENV}] Server running at http://localhost:${env.PORT}`);
  console.log(`API: http://localhost:${env.PORT}/api`);
});

// Graceful shutdown (phỏng vấn: production best practice)
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  server.close(() => process.exit(0));
});
