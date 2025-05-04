import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();
const OTP_EXPIRATION_MINUTES = 10; // Valid for 10 mins

export const createOtp = async (userId: string): Promise<string> => {
  const otp = crypto.randomInt(10000, 99999).toString(); // 5-digit OTP
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_EXPIRATION_MINUTES * 60000);

  await prisma.otpverification.deleteMany({
    where: { userId },
  });

  await prisma.otpverification.create({
    data: {
      userId,
      otp,
      createdAt: now,
      expiresAt,
    },
  });

  return otp;
};

export const verifyOtp = async (userId: string, otp: string): Promise<boolean> => {
  const otpRecord = await prisma.otpverification.findUnique({
    where: { userId },
  });

  if (!otpRecord) {
    return false;
  }

  const now = new Date();
  if (now > otpRecord.expiresAt) {
    await prisma.otpverification.delete({ where: { userId } });
    return false;
  }

  if (otpRecord.otp !== otp) {
    return false;
  }

  await prisma.otpverification.delete({
    where: { userId },
  });

  return true;
};