import { GraduationEntry, GraduationList, GraduationApplication, CoverLetter } from '@prisma/client';
import {GraduationEntryDto, GraduationListDto, CoverLetterDataDto, CoverLetterResponseDto, ApprovedApplicationDto, CoverLetterDto} from '../dtos/graduation.dto';

type GraduationEntryWithCoverLetter = GraduationEntry & {
  coverLetter?: CoverLetter | null;
};

export const toGraduationEntryDto = (entry: GraduationEntryWithCoverLetter): GraduationEntryDto => {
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
    
    // Cover letter relation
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
      graduationEntryId: entry.coverLetter.graduationEntryId,
    } : undefined,
  };
};

export const toGraduationListDto = (list: GraduationList & { entries: GraduationEntryWithCoverLetter[] }): GraduationListDto => {
  return {
    id: list.id,
    name: list.name,
    description: list.description || undefined,
    entries: list.entries.map(toGraduationEntryDto),
  };
};

export const toCoverLetterDataDto = (entry: GraduationEntryWithCoverLetter): CoverLetterDataDto => ({
  studentId: entry.studentId,
  studentName: entry.studentName,
  studentLastName: entry.studentLastName,
  gpa: entry.gpa,
  graduationDate: entry.graduationDate,
  department: entry.department,
  creditsEarned: entry.creditsEarned,
  status: entry.status,
  notes: entry.notes || undefined,
  
  // Cover letter data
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
    graduationEntryId: entry.coverLetter.graduationEntryId,
  } : undefined,
});

export const toCoverLetterResponseDto = (entry: GraduationEntryWithCoverLetter, message: string): CoverLetterResponseDto => ({
  message,
  entry: {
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
    
    // Cover letter data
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
      graduationEntryId: entry.coverLetter.graduationEntryId,
    } : undefined,
  }
});

export const toApprovedApplicationDto = (
  application: GraduationApplication
): ApprovedApplicationDto => {
  const dept: string | null = application.departmentName;

  if (dept === null) {
    throw new Error("Department cannot be null");
  }

  return {
    id: application.id,
    studentId: application.studentId,
    studentName: application.studentName,
    studentLastName: application.studentLastName,
    submissionDate: application.submissionDate,
    gpaOverall: application.gpaOverall,
    totalCredits: application.totalCredits,
    departmentName: dept,
  };
};
