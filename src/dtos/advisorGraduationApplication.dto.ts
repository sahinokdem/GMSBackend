import { ApplicationStatus } from '@prisma/client';

export interface GraduationApplicationDto {
  id: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  submissionDate: Date;
  departmentName: string;
  status: ApplicationStatus;
  gpaOverall: number;
  totalCredits: number;
}

export interface GraduationApplicationDetailDto extends GraduationApplicationDto {
  feedback?: string;
  reviewDate?: Date;
  advisorId?: string;
  departmentId: string;
}

export interface ApplicationReviewDto {
  applicationId: string;
  advisorId: string;
  status: ApplicationStatus;
  feedback?: string;
}

export interface ApplicationListResponseDto {
  applications: GraduationApplicationDto[];
  total: number;
}