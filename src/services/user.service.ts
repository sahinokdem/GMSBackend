import { PrismaClient, User, Role, AcademicYear } from '@prisma/client';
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
  const { password, studentId, academicYear, ...rest } = userData;
  
  // Check if studentId is provided when role is STUDENT
  if (rest.role === Role.STUDENT && !studentId) {
    throw new Error('Student ID is required for student registration');
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);

  // Use a transaction to ensure both user and student records are created atomically
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        ...rest,
        password: hashedPassword,
      },
    });

    // If the role is STUDENT, create a student record
    if (user.role === Role.STUDENT) {
      await tx.student.create({
        data: {
          userId: user.id,
          studentId: studentId!,
          academicYear: academicYear!,
        },
      });
    }

    return user;
  });
};

export const validatePassword = async (user: User, password: string): Promise<boolean> => {
  return bcrypt.compare(password, user.password);
};

export const bulkCreateAllowedUsers = async (allowedUsers: Array<{email: string, role: Role}>): Promise<number> => {
  const results = await prisma.allowedUser.createMany({
    data: allowedUsers.map(user => ({
      email: user.email,
      role: user.role,
    })),
    skipDuplicates: true,
  });
  return results.count;
};