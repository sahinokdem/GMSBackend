import { PrismaClient, User, Role } from '@prisma/client';
import { RegisterDto } from '../dtos/auth.dto';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const findUserByEmail = async (email: string): Promise<User | null> => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const isUserAllowed = async (email: string, role: Role, studentId?: string): Promise<{ allowed: boolean; advisorEmail?: string }> => {
  const allowedUser = await prisma.allowedUser.findUnique({
    where: { email },
  });
  
  if (!allowedUser || allowedUser.role !== role) {
    return { allowed: false };
  }
  
  // If role is STUDENT, validate studentId
  if (role === Role.STUDENT) {
    if (!studentId) {
      return { allowed: false };
    }
    if (allowedUser.studentId !== studentId) {
      return { allowed: false };
    }
    return { allowed: true, advisorEmail: allowedUser.advisorEmail || undefined };
  }
  
  return { allowed: true };
};

export const createUser = async (userData: RegisterDto & { advisorEmail?: string }): Promise<User> => {
  const { password, studentId, advisorEmail, ...rest } = userData;
  
  if (rest.role === Role.STUDENT && !studentId) {
    throw new Error('Student ID is required for student registration');
  }
  
  // Check if studentId is already used by another user
  if (rest.role === Role.STUDENT && studentId) {
    const existingStudent = await prisma.student.findUnique({
      where: { studentId },
    });
    
    if (existingStudent) {
      throw new Error('Student ID is already registered');
    }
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

    // If the role is STUDENT, create a student record with advisor relationship
    if (user.role === Role.STUDENT) {
      // Find advisor user by email
      let advisorId: string | undefined;
      if (advisorEmail) {
        const advisor = await tx.user.findUnique({
          where: { email: advisorEmail, role: Role.ADVISOR },
        });
        advisorId = advisor?.id;
      }

      await tx.student.create({
        data: {
          userId: user.id,
          studentId: studentId!,
          advisorId,
        },
      });
    }

    return user;
  });
};

export const validatePassword = async (user: User, password: string): Promise<boolean> => {
  return bcrypt.compare(password, user.password);
};

export const bulkCreateAllowedUsers = async (allowedUsers: Array<{email: string, role: Role, studentId?: string, advisorEmail?: string}>): Promise<number> => {
  const results = await prisma.allowedUser.createMany({
    data: allowedUsers.map(user => ({
      email: user.email,
      role: user.role,
      studentId: user.studentId,
      advisorEmail: user.advisorEmail,
    })),
    skipDuplicates: true,
  });
  return results.count;
};