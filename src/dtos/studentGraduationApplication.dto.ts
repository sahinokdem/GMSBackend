import { ApplicationStatus } from '@prisma/client';

export interface GraduationApplicationSubmitDto {
  studentId: string;
  gpaOverall: number;
  totalCredits: number;
  departmentId: string;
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
}

export interface GraduationApplicationDetailsDto extends GraduationApplicationResponseDto {
  reviewDate?: Date;
  feedback?: string;
  advisorId?: string;
  departmentId: string;
}
