import { PrismaClient, GraduationStatus, CoverLetterStage } from '@prisma/client';
import { FacultyCoverLetterDto, CoverLetterListDto, SignCoverLetterResponseDto } from '../dtos/facultySecretary.dto';
import { toFacultyCoverLetterDto, toSignCoverLetterResponseDto } from '../mappers/facultySecretary.mapper';

const prisma = new PrismaClient();

/**
 * Get all cover letters pending faculty secretary signature from department chairs
 * Returns entries with status COMPLETED and stage PENDING_FACULTY_SECRETARY
 * Faculty secretary can have cover letters from multiple department chairs with same department
 */
export const getCoverLettersFromDepChairs = async (department?: string): Promise<CoverLetterListDto> => {
  const whereClause: any = {
    status: GraduationStatus.COMPLETED,
    coverLetter: {
      stage: CoverLetterStage.PENDING_FACULTY_SECRETARY,
      departmentChairSigned: true, // Ensure it's been signed by department chair
    }
  };

  // If department is specified, filter by department
  if (department) {
    whereClause.department = department;
  }

  const entries = await prisma.graduationEntry.findMany({
    where: whereClause,
    include: {
      coverLetter: true
    },
    orderBy: [
      { department: 'asc' }, // Group by department first
      { createdAt: 'desc' }   // Then by creation date
    ]
  });

  const coverLetters = entries.map(toFacultyCoverLetterDto);

  return {
    coverLetters,
    total: coverLetters.length
  };
};

/**
 * Get a specific cover letter by ID for faculty secretary review
 */
export const getCoverLetterById = async (entryId: string): Promise<FacultyCoverLetterDto> => {
  const entry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  if (entry.status !== GraduationStatus.COMPLETED) {
    throw new Error('Cover letter has not been generated yet');
  }

  if (!entry.coverLetter) {
    throw new Error('Cover letter has not been generated yet');
  }

  if (entry.coverLetter.stage !== CoverLetterStage.PENDING_FACULTY_SECRETARY) {
    throw new Error('Cover letter is not pending faculty secretary review');
  }

  if (!entry.coverLetter.departmentChairSigned) {
    throw new Error('Cover letter has not been signed by department chair yet');
  }

  return toFacultyCoverLetterDto(entry);
};

/**
 * Sign a cover letter as faculty secretary and forward to student affairs
 */
export const signCoverLetter = async (entryId: string, facultySecretaryId: string): Promise<SignCoverLetterResponseDto> => {
  const entry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  if (entry.status !== GraduationStatus.COMPLETED) {
    throw new Error('Cover letter must be generated before it can be signed');
  }

  if (!entry.coverLetter) {
    throw new Error('Cover letter has not been generated yet');
  }

  if (entry.coverLetter.stage !== CoverLetterStage.PENDING_FACULTY_SECRETARY) {
    throw new Error('Cover letter is not pending faculty secretary signature');
  }

  if (!entry.coverLetter.departmentChairSigned) {
    throw new Error('Cover letter must be signed by department chair first');
  }

  if (entry.coverLetter.facultySecretary) {
    throw new Error('Cover letter has already been signed by faculty secretary');
  }

  // Update the cover letter with faculty secretary signature
  await prisma.coverLetter.update({
    where: { id: entry.coverLetter.id },
    data: {
      facultySecretary: true,
      facultySecretarySignedBy: facultySecretaryId,
      facultySecretarySignedAt: new Date(),
      stage: CoverLetterStage.PENDING_STUDENT_AFFAIRS
    }
  });

  // Get the updated entry with cover letter
  const updatedEntry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  return toSignCoverLetterResponseDto(updatedEntry!, 'Cover letter signed successfully and forwarded to Student Affairs');
};
