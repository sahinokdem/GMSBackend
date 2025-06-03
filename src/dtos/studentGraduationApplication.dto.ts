import { ApplicationStatus } from '@prisma/client';

export interface GraduationApplicationSubmitDto {
  departmentName: string;
}

export interface GraduationApplicationResponseDto {
  id: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  submissionDate: Date;
  status: ApplicationStatus;
  gpaOverall: number;
  totalCredits: number;
  departmentName: string;
  missingCourses: string[]; // New field
}

export interface GraduationApplicationDetailsDto extends GraduationApplicationResponseDto {
  reviewDate?: Date;
  feedback?: string;
  advisorId?: string;
}
