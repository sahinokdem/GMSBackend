import { GraduationStatus } from '@prisma/client';

export interface GraduationStatusResponseDto {
  id: string;
  status: GraduationStatus;
  studentName: string;
  studentLastName: string;
  gpa: number;
  graduationDate: Date;
  department: string;
  creditsEarned: number;
  notes?: string;
  listName: string;
  lastUpdated: Date;
  pendingTasks?: string[];
}

export interface GraduationStatusErrorDto {
  message: string;
  errorCode: string;
  timestamp: Date;
} 