import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import authRoutes from './routes/auth.routes';
import graduationRoutes from './routes/graduation.routes';
import advisorGraduationApplicationRoutes from './routes/advisorGraduationApplication.routes';
import studentGraduationApplicationRoutes from './routes/studentGraduationApplication.routes';
import graduationStatusRoutes from './routes/graduationStatus.routes';
import applicationStatusRoutes from './routes/applicationStatus.routes';
import adminRoutes from "./routes/admin.routes";
import departmentChairRoutes from './routes/departmentChair.routes';
import facultySecretaryRoutes from './routes/facultySecretary.routes';
import { errorMiddleware } from './middleware/error.middleware';
import { swaggerAuth } from './middleware/swagger-auth.middleware';
import studentAffairsRoutes from './routes/studentAffairs.routes';


const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Swagger documentation (protected with basic auth - ADMIN only)
/*
app.use('/api-docs', swaggerAuth, swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'GMS API Documentation - Admin Access',
  swaggerOptions: {
    url: `${process.env.APP_URL}/api-docs/swagger.json`,
  },
}));
*/
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));



// Routes
app.use('/api/auth', authRoutes);
app.use('/api/graduation', graduationRoutes);
app.use('/api/advisor/graduation-applications', advisorGraduationApplicationRoutes);
app.use('/api/student/graduation-applications', studentGraduationApplicationRoutes);
app.use('/api/student/graduation-status', graduationStatusRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student-affairs', studentAffairsRoutes);
app.use('/api/student/application-status', applicationStatusRoutes);
app.use('/api/department-chair', departmentChairRoutes);
app.use('/api/faculty-secretary', facultySecretaryRoutes);

// Error handling
app.use(errorMiddleware);

export default app;