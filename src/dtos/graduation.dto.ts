import { GraduationStatus, CoverLetterStage } from '@prisma/client';

export interface CoverLetterDto {
  id?: string;
  stage?: CoverLetterStage;
  
  // Department Chair signing
  departmentChairSigned?: boolean;
  departmentChairSignedBy?: string;
  departmentChairSignedAt?: Date;
  
  // Faculty Secretary signing
  facultySecretary?: boolean;
  facultySecretarySignedBy?: string;
  facultySecretarySignedAt?: Date;
  
  // Student Affairs signing
  studentAffairsSigned?: boolean;
  studentAffairsSignedBy?: string;
  studentAffairsSignedAt?: Date;
  
  // Overall completion status
  isFullySigned?: boolean;
  completedAt?: Date;
  
  graduationEntryId?: string;
}

export interface GraduationEntryDto {
  id?: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  gpa: number;
  graduationDate: Date | string;
  department: string;
  creditsEarned: number;
  status?: GraduationStatus;
  notes?: string;
  
  // Cover letter relation
  coverLetter?: CoverLetterDto;
}

export interface GraduationListDto {
  id?: string;
  name: string;
  description?: string;
  entries: GraduationEntryDto[];
}

export interface ImportValidationResultDto {
  isValid: boolean;
  errors: ImportValidationErrorDto[];
  validEntries: GraduationEntryDto[];
  summary: {
    total: number;
    valid: number;
    invalid: number;
  };
}

export interface ImportValidationErrorDto {
  row: number;
  errors: {
    field: string;
    message: string;
  }[];
}

export interface CreateGraduationListDto {
  name: string;
  description?: string;
  entries: GraduationEntryDto[];
}

export interface ExportOptionsDto {
  format: 'csv';
  graduationListId: string;
  includeHeaders?: boolean;
}

export interface UpdateGraduationEntryDto {
  studentId?: string;
  studentName?: string;
  studentLastName?: string;
  gpa?: number;
  graduationDate?: Date | string;
  department?: string;
  creditsEarned?: number;
  status?: GraduationStatus;
  notes?: string;
}

export interface ValidationErrorDto {
  field: string;
  message: string;
}

export interface UpdateValidationResultDto {
  isValid: boolean;
  errors: ValidationErrorDto[];
}

export interface CoverLetterDataDto {
  studentId: string;
  studentName: string;
  studentLastName: string;
  gpa: number;
  graduationDate: Date;
  department: string;
  creditsEarned: number;
  status: string;
  notes?: string;
  
  // Cover letter data
  coverLetter?: CoverLetterDto;
}

export interface GenerateCoverLetterDto {
  notes: string;
}

export interface CoverLetterResponseDto {
  message: string;
  entry: {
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
    
    // Cover letter data
    coverLetter?: CoverLetterDto;
  };
}

export interface ApprovedApplicationDto {
  id: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  submissionDate: Date;
  gpaOverall: number;
  totalCredits: number;
  departmentName: string;
}

export interface ApprovedApplicationsListDto {
  applications: ApprovedApplicationDto[];
  total: number;
}

export interface MapToGraduationEntryDto {
  applicationId: string;
  graduationListId: string;
}

export interface MapToGraduationEntryResponseDto {
  message: string;
  graduationListId: string;
  entryId: string;
}

export interface GraduationRankingDto extends GraduationEntryDto {
  rank: number;
  departmentId: string;
}

export interface GraduationRankingsResponseDto {
  data: GraduationRankingDto[];
  meta: {
    total: number;
    departmentId: string;
  };
}
