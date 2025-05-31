import { GraduationEntry, CoverLetter } from '@prisma/client';
import { StudentAffairsCoverLetterDto, StudentAffairsSignCoverLetterResponseDto } from '../dtos/studentAffairs.dto';

export type GraduationEntryWithCoverLetter = GraduationEntry & {
  coverLetter: CoverLetter | null;
};

export const toStudentAffairsCoverLetterDto = (entry: GraduationEntryWithCoverLetter): StudentAffairsCoverLetterDto => {
  if (!entry.coverLetter) {
    throw new Error('Cover letter not found for graduation entry');
  }

  return {
    id: entry.id,
    studentId: entry.studentId,
    studentName: entry.studentName,
    studentLastName: entry.studentLastName,
    gpa: entry.gpa,
    graduationDate: entry.graduationDate.toISOString(),
    department: entry.department,
    creditsEarned: entry.creditsEarned,
    coverLetter: {
      id: entry.coverLetter.id,
      stage: entry.coverLetter.stage,
      departmentChairSigned: entry.coverLetter.departmentChairSigned,
      departmentChairSignedAt: entry.coverLetter.departmentChairSignedAt?.toISOString() || null,
      facultySecretary: entry.coverLetter.facultySecretary,
      facultySecretarySignedAt: entry.coverLetter.facultySecretarySignedAt?.toISOString() || null,
      studentAffairsSigned: entry.coverLetter.studentAffairsSigned,
      studentAffairsSignedAt: entry.coverLetter.studentAffairsSignedAt?.toISOString() || null,
      isFullySigned: entry.coverLetter.isFullySigned,
      completedAt: entry.coverLetter.completedAt?.toISOString() || null,
    }
  };
};

export const toStudentAffairsSignCoverLetterResponseDto = (
  entry: GraduationEntryWithCoverLetter, 
  message: string
): StudentAffairsSignCoverLetterResponseDto => {
  return {
    message,
    entry: toStudentAffairsCoverLetterDto(entry)
  };
};
