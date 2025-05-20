import { GraduationEntry, GraduationList } from '@prisma/client';
import { GraduationEntryDto, GraduationListDto } from '../dtos/graduation.dto';

export const toGraduationEntryDto = (entry: GraduationEntry): GraduationEntryDto => {
  return {
    id: entry.id,
    studentId: entry.studentId,
    studentName: entry.studentName,
    studentLastName: entry.studentLastName,
    gpa: entry.gpa,
    graduationDate: entry.graduationDate,
    department: entry.department,
    programType: entry.programType,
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
