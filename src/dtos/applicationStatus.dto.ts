import { ApplicationStatus } from '@prisma/client';

export interface ApplicationStatusResponseDto {
  id: string;
  status: ApplicationStatus;
  submissionDate: Date;
  reviewDate?: Date;
  feedback?: string;
  departmentName: string;
  lastUpdated: Date;
  pendingTasks?: string[];
} 