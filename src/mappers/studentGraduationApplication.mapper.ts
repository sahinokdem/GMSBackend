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
    missingCourses: [
      application.missingCourses0,
      application.missingCourses1,
      application.missingCourses2,
    ].filter((course) => course !== null) as string[], // Filter out null values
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
  };
};

export const fromGraduationApplicationDto = (
  dto: GraduationApplicationResponseDto
): Partial<GraduationApplication> => {
  return {
    id: dto.id,
    studentId: dto.studentId,
    studentName: dto.studentName,
    studentLastName: dto.studentLastName,
    submissionDate: dto.submissionDate,
    status: dto.status,
    gpaOverall: dto.gpaOverall,
    totalCredits: dto.totalCredits,
    departmentName: dto.departmentName,
    missingCourses0: dto.missingCourses[0] || null,
    missingCourses1: dto.missingCourses[1] || null,
    missingCourses2: dto.missingCourses[2] || null,
  };
};
