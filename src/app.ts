import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes';
<<<<<<< HEAD
import curriculumRoutes from './routes/curriculum.routes'; // New import
=======
import graduationRoutes from './routes/graduation.routes';
>>>>>>> origin/main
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
<<<<<<< HEAD
app.use('/api/curriculum', curriculumRoutes); // Register curriculum routes
=======
app.use('/api/graduation', graduationRoutes);
>>>>>>> origin/main

// Error handling
app.use(errorMiddleware);

export default app;