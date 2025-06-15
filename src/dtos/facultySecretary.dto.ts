import { CoverLetterStage } from '@prisma/client';
import { GraduationEntryDto } from './graduation.dto';

export interface FacultyCoverLetterDto {
  id: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  gpa: number;
  graduationDate: Date;
  department: string;
  creditsEarned: number;
  status: string;
  notes?: string;
  
  // Cover letter data from separate table
  coverLetter?: {
    id?: string;
    stage?: CoverLetterStage;
    departmentChairSigned: boolean;
    departmentChairSignedBy?: string;
    departmentChairSignedAt?: Date;
    facultySecretary: boolean;
    facultySecretarySignedBy?: string;
    facultySecretarySignedAt?: Date;
    studentAffairsSigned: boolean;
    studentAffairsSignedBy?: string;
    studentAffairsSignedAt?: Date;
    isFullySigned: boolean;
    completedAt?: Date;
  };
}

export interface SignCoverLetterDto {
  entryId: string;
}

export interface SignCoverLetterResponseDto {
  message: string;
  entry: FacultyCoverLetterDto;
}

export interface CoverLetterListDto {
  coverLetters: FacultyCoverLetterDto[];
  total: number;
}

export interface GraduationRankingDto extends GraduationEntryDto {
  rank: number;
  facultyId: string;
}

export interface GraduationRankingsResponseDto {
  data: GraduationRankingDto[];
  meta: {
    total: number;
    facultyId: string;
  };
}