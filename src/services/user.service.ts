import { PrismaClient, User, Role } from '@prisma/client';
import { RegisterDto } from '../dtos/auth.dto';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const findUserByEmail = async (email: string): Promise<User | null> => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const isUserAllowed = async (email: string, role: Role): Promise<boolean> => {
  const allowedUser = await prisma.allowedUser.findUnique({
    where: { email },
  });
  
  return !!allowedUser && allowedUser.role === role;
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

export const validatePassword = async (user: User, password: string): Promise<boolean> => {
  return bcrypt.compare(password, user.password);
};