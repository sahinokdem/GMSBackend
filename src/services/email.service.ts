import nodemailer from 'nodemailer';
import { emailConfig } from '../config/email';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: emailConfig.host,
    port: emailConfig.port,
    secure: emailConfig.port === 465,
    auth: {
      user: emailConfig.user,
      pass: emailConfig.pass,
    },
  });
};

export const sendVerificationEmail = async (email: string, token: string): Promise<void> => {
  const transporter = createTransporter();
  const verificationUrl = `${process.env.APP_URL}/verify-email?token=${token}`;
  
  await transporter.sendMail({
    from: emailConfig.from,
    to: email,
    subject: 'Please verify your email',
    html: `
      <h1>Email Verification</h1>
      <p>Please click the link below to verify your email:</p>
      <a href="${verificationUrl}">${verificationUrl}</a>
    `,
  });
};