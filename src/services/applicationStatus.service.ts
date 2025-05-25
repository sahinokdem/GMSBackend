import { PrismaClient, ApplicationStatus } from '@prisma/client';
import { ApplicationStatusResponseDto } from '../dtos/applicationStatus.dto';

const prisma = new PrismaClient();

export const getStudentApplicationStatus = async (studentId: string): Promise<ApplicationStatusResponseDto> => {
  const application = await prisma.graduationApplication.findFirst({
    where: {
      studentId: studentId,
    },
    include: {
      student: true,
    },
  });

  if (!application) {
    throw new Error('No graduation application found for this student');
  }

  return {
    id: application.id,
    status: application.status,
    submissionDate: application.submissionDate,
    reviewDate: application.reviewDate ?? undefined,
    feedback: application.feedback ?? undefined,
    departmentName: application.departmentName,
    lastUpdated: application.updatedAt,
    pendingTasks: getPendingTasks(application.status),
  };
};

const getPendingTasks = (status: ApplicationStatus): string[] => {
  const taskMap: Record<ApplicationStatus, string[]> = {
    PENDING: ['Waiting for initial review by advisor'],
    UNDER_REVIEW_BY_ADVISOR: ['Application is being reviewed by advisor'],
    APPROVED_BY_ADVISOR: ['Application is approved by advisor'],
    UNDER_REVIEW_BY_DEPSEC: ['Application is being reviewed by department secretary'],
    APPROVED_BY_DEPSEC: ['Application is approved by department secretary'],
    RETURNED_FOR_REVISION: ['Update application based on feedback', 'Resubmit application'],
    REJECTED: ['Cannot graduate at this semester'],
    APPROVED: ['Congratulations! You can graduate at this semester']
  };

  return taskMap[status] || [];
}; 