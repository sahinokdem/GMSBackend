// src/services/user.service.ts
import { PrismaClient, User } from '@prisma/client';
import { RegisterDto } from '../dtos/auth.dto';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

export const findUserByEmail = async (email: string): Promise<User | null> => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const isUserAllowed = async (email: string): Promise<boolean> => {
  const allowedUser = await prisma.allowedUser.findUnique({
    where: { email },
  });
  
  return !!allowedUser;
};

export const createUser = async (userData: RegisterDto): Promise<User> => {
  const { password, ...rest } = userData;
  const hashedPassword = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      ...rest,
      password: hashedPassword,
    },
  });
};

export const verifyUser = async (token: string): Promise<User | null> => {
  const user = await prisma.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    return null;
  }

  return prisma.user.update({
    where: { id: user.id },
    data: {
      isVerified: true,
      verificationToken: null,
    },
  });
};

export const validatePassword = async (user: User, password: string): Promise<boolean> => {
  return bcrypt.compare(password, user.password);
};