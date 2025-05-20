export enum GraduationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum ProgramType {
  UNDERGRADUATE = 'UNDERGRADUATE',
  GRADUATE = 'GRADUATE',
  PHD = 'PHD',
}

export interface GraduationEntryDto {
  id?: string;
  studentId: string;
  studentName: string;
  studentLastName: string;
  gpa: number;
  graduationDate: Date | string;
  department: string;
  programType: ProgramType;
  creditsEarned: number;
  status?: GraduationStatus;
  notes?: string;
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
  format: 'csv' | 'excel';
  graduationListId: string;
  includeHeaders?: boolean;
}
