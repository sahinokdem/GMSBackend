import { ApplicationStatus } from '@prisma/client';

export interface GraduationStatusResponseDto {
  id: string;
  status: ApplicationStatus;
  submissionDate: Date;
  reviewDate?: Date;
  feedback?: string;
  departmentName: string;
  lastUpdated: Date;
  pendingTasks?: string[];
  departmentContactInfo?: {
    email: string;
    phone?: string;
    office?: string;
  };
}

export interface GraduationStatusErrorDto {
  message: string;
  errorCode: string;
  timestamp: Date;
} 