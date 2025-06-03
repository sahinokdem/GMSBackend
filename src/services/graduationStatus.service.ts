import { PrismaClient, GraduationStatus } from '@prisma/client';
import { GraduationStatusResponseDto } from '../dtos/graduationStatus.dto';

const prisma = new PrismaClient();

export const getStudentGraduationStatus = async (studentId: string): Promise<GraduationStatusResponseDto> => {
  const graduationEntry = await prisma.graduationEntry.findFirst({
    where: {
      studentId: studentId,
    },
    include: {
      graduationList: true,
    },
  });

  if (!graduationEntry) {
    throw new Error('No graduation entry found for this student');
  }

  return {
    id: graduationEntry.id,
    status: graduationEntry.status,
    studentName: graduationEntry.studentName,
    studentLastName: graduationEntry.studentLastName,
    gpa: graduationEntry.gpa,
    graduationDate: graduationEntry.graduationDate,
    department: graduationEntry.department,
    creditsEarned: graduationEntry.creditsEarned,
    notes: graduationEntry.notes ?? undefined,
    listName: graduationEntry.graduationList.name,
    lastUpdated: graduationEntry.updatedAt,
    pendingTasks: getPendingTasks(graduationEntry.status),
  };
};

const getPendingTasks = (status: GraduationStatus): string[] => {
  const taskMap: Record<GraduationStatus, string[]> = {
    NEW: ['Your graduation entry is being processed'],
    UNDER_REVIEW: ['Your graduation entry is under review'],
    PENDING_ISSUES: ['There are issues that need to be resolved', 'Contact your department secretary'],
    APPROVED: ['Congratulations! Your graduation is approved'],
    REJECTED: ['Your graduation entry has been rejected', 'Contact your department for details'],
    COMPLETED: ['Your graduation process is complete', 'You can collect your diploma']
  };

  return taskMap[status] || [];
}; 