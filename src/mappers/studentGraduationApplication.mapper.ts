import { GraduationApplication } from '@prisma/client';
import {
  GraduationApplicationResponseDto,
  GraduationApplicationDetailsDto
} from '../dtos/studentGraduationApplication.dto';

export const toGraduationApplicationResponseDto = (
  application: GraduationApplication
): GraduationApplicationResponseDto => {
  return {
    id: application.id,
    studentId: application.studentId,
    studentName: application.studentName,
    studentLastName: application.studentLastName,
    submissionDate: application.submissionDate,
    status: application.status,
    gpaOverall: application.gpaOverall,
    totalCredits: application.totalCredits,
    departmentName: application.departmentName,
  };
};

export const toGraduationApplicationDetailsDto = (
  application: GraduationApplication
): GraduationApplicationDetailsDto => {
  return {
    ...toGraduationApplicationResponseDto(application),
    reviewDate: application.reviewDate || undefined,
    feedback: application.feedback || undefined,
    advisorId: application.advisorId || undefined,
    departmentId: application.departmentId,
  };
};
