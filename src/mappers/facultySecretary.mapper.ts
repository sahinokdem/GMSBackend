import { GraduationEntry, CoverLetter } from '@prisma/client';
import { FacultyCoverLetterDto, SignCoverLetterResponseDto } from '../dtos/facultySecretary.dto';

type GraduationEntryWithCoverLetter = GraduationEntry & {
  coverLetter?: CoverLetter | null;
};

export const toFacultyCoverLetterDto = (entry: GraduationEntryWithCoverLetter): FacultyCoverLetterDto => {
  return {
    id: entry.id,
    studentId: entry.studentId,
    studentName: entry.studentName,
    studentLastName: entry.studentLastName,
    gpa: entry.gpa,
    graduationDate: entry.graduationDate,
    department: entry.department,
    creditsEarned: entry.creditsEarned,
    status: entry.status,
    notes: entry.notes || undefined,
    
    // Cover letter data from separate table
    coverLetter: entry.coverLetter ? {
      id: entry.coverLetter.id,
      stage: entry.coverLetter.stage,
      departmentChairSigned: entry.coverLetter.departmentChairSigned,
      departmentChairSignedBy: entry.coverLetter.departmentChairSignedBy || undefined,
      departmentChairSignedAt: entry.coverLetter.departmentChairSignedAt || undefined,
      facultySecretary: entry.coverLetter.facultySecretary,
      facultySecretarySignedBy: entry.coverLetter.facultySecretarySignedBy || undefined,
      facultySecretarySignedAt: entry.coverLetter.facultySecretarySignedAt || undefined,
      studentAffairsSigned: entry.coverLetter.studentAffairsSigned,
      studentAffairsSignedBy: entry.coverLetter.studentAffairsSignedBy || undefined,
      studentAffairsSignedAt: entry.coverLetter.studentAffairsSignedAt || undefined,
      isFullySigned: entry.coverLetter.isFullySigned,
      completedAt: entry.coverLetter.completedAt || undefined,
    } : undefined,
  };
};

export const toSignCoverLetterResponseDto = (entry: GraduationEntryWithCoverLetter, message: string): SignCoverLetterResponseDto => {
  return {
    message,
    entry: toFacultyCoverLetterDto(entry),
  };
};
