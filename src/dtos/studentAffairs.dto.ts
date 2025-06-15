import { CoverLetterStage } from '@prisma/client';
import { GraduationEntryDto } from './graduation.dto';

export interface StudentAffairsCoverLetterDto {
  id: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  gpa: number;
  graduationDate: string;
  department: string;
  creditsEarned: number;
  coverLetter: {
    id: string;
    stage: CoverLetterStage;
    departmentChairSigned: boolean;
    departmentChairSignedAt: string | null;
    facultySecretary: boolean;
    facultySecretarySignedAt: string | null;
    studentAffairsSigned: boolean;
    studentAffairsSignedAt: string | null;
    isFullySigned: boolean;
    completedAt: string | null;
  };
}

export interface StudentAffairsCoverLetterListDto {
  coverLetters: StudentAffairsCoverLetterDto[];
  total: number;
}

export interface StudentAffairsSignCoverLetterResponseDto {
  message: string;
  entry: StudentAffairsCoverLetterDto;
}

export interface GraduationRankingDto extends GraduationEntryDto {
  rank: number;
}

export interface GraduationRankingsResponseDto {
  data: GraduationRankingDto[];
  meta: {
    total: number;
  };
}
