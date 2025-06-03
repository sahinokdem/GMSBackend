import { GraduationApplication } from '@prisma/client';
import { 
  GraduationApplicationDto, 
  GraduationApplicationDetailDto
} from '../dtos/advisorGraduationApplication.dto';

export const toGraduationApplicationDto = (application: GraduationApplication): GraduationApplicationDto => {
  return {
    id: application.id,
    studentId: application.studentId,
    studentName: application.studentName,
    studentLastName: application.studentLastName,
    submissionDate: application.submissionDate,
    departmentName: application.departmentName,
    status: application.status,
    gpaOverall: application.gpaOverall,
    totalCredits: application.totalCredits,
    missingCourses0: application.missingCourses0 || undefined,
    missingCourses1: application.missingCourses1 || undefined, 
    missingCourses2: application.missingCourses2 || undefined,
  };
};

export const toGraduationApplicationDetailDto = (application: GraduationApplication): GraduationApplicationDetailDto => {
  return {
    ...toGraduationApplicationDto(application),
    feedback: application.feedback || undefined,
    reviewDate: application.reviewDate || undefined,
    advisorId: application.advisorId || undefined,
    departmentId: application.departmentId,
  };
};