import { GraduationEntry, GraduationList } from '@prisma/client';
import {GraduationEntryDto, GraduationListDto, CoverLetterDataDto, CoverLetterResponseDto} from '../dtos/graduation.dto';

export const toGraduationEntryDto = (entry: GraduationEntry): GraduationEntryDto => {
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
  };
};

export const toGraduationListDto = (list: GraduationList & { entries: GraduationEntry[] }): GraduationListDto => {
  return {
    id: list.id,
    name: list.name,
    description: list.description || undefined,
    entries: list.entries.map(toGraduationEntryDto),
  };
};

export const toCoverLetterDataDto = (entry: GraduationEntry): CoverLetterDataDto => ({
  studentId: entry.studentId,
  studentName: entry.studentName,
  studentLastName: entry.studentLastName,
  gpa: entry.gpa,
  graduationDate: entry.graduationDate,
  department: entry.department,
  creditsEarned: entry.creditsEarned,
  status: entry.status,
  notes: entry.notes || undefined
});

export const toCoverLetterResponseDto = (entry: GraduationEntry, message: string): CoverLetterResponseDto => ({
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
    notes: entry.notes || undefined
  }
});
