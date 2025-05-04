import dotenv from 'dotenv';

dotenv.config();

export const emailConfig = {
  host: process.env.EMAIL_HOST || 'smtp.example.com',
  port: parseInt(process.env.EMAIL_PORT || '587', 10),
  user: process.env.EMAIL_USER || 'user@example.com',
  pass: process.env.EMAIL_PASS || 'password',
  from: process.env.EMAIL_FROM || 'noreply@example.com',
};