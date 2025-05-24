import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes';
import graduationRoutes from './routes/graduation.routes';
import advisorGraduationApplicationRoutes from './routes/advisorGraduationApplication.routes';
import studentGraduationApplicationRoutes from './routes/studentGraduationApplication.routes';
import graduationStatusRoutes from './routes/graduationStatus.routes';

import { errorMiddleware } from './middleware/error.middleware';

const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/graduation', graduationRoutes);
app.use('/api/advisor/graduation-applications', advisorGraduationApplicationRoutes);
app.use('/api/student/graduation-applications', studentGraduationApplicationRoutes);
app.use('/api/graduation', graduationStatusRoutes);

// Error handling
app.use(errorMiddleware);

export default app;