import cors from 'cors';
import { env } from './env.js';

export const corsMiddleware = cors({
  origin: env.corsOrigins === '*' ? true : env.corsOrigins,
  credentials: true,
});
