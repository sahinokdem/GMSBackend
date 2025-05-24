import dotenv from 'dotenv';

dotenv.config();

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your-secret-key',
  expiresIn: 86400, // 1 day for testing, later it'll configured to 7200(2 hrs)
};