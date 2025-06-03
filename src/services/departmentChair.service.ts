import { PrismaClient, GraduationStatus, CoverLetterStage } from '@prisma/client';
import { CoverLetterDto, CoverLetterListDto, SignCoverLetterResponseDto } from '../dtos/departmentChair.dto';
import { toCoverLetterDto, toSignCoverLetterResponseDto } from '../mappers/departmentChair.mapper';

const prisma = new PrismaClient();

/**
 * Get all cover letters pending department chair signature
 * Only returns entries with status COMPLETED and cover letter stage PENDING_DEPARTMENT_CHAIR
 */
export const getCoverLettersForReview = async (): Promise<CoverLetterListDto> => {
  const entries = await prisma.graduationEntry.findMany({
    where: {
      status: GraduationStatus.COMPLETED,
      coverLetter: {
        stage: CoverLetterStage.PENDING_DEPARTMENT_CHAIR
      }
    },
    include: {
      coverLetter: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  const coverLetters = entries.map(toCoverLetterDto);

  return {
    coverLetters,
    total: coverLetters.length
  };
};

/**
 * Get a specific cover letter by ID for department chair review
 */
export const getCoverLetterById = async (entryId: string): Promise<CoverLetterDto> => {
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

  if (!entry.coverLetter || entry.coverLetter.stage !== CoverLetterStage.PENDING_DEPARTMENT_CHAIR) {
    throw new Error('Cover letter is not pending department chair review');
  }

  return toCoverLetterDto(entry);
};

/**
 * Sign a cover letter as department chair and forward to faculty secretary
 */
export const signCoverLetter = async (entryId: string, chairId: string): Promise<SignCoverLetterResponseDto> => {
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

  if (entry.coverLetter.stage !== CoverLetterStage.PENDING_DEPARTMENT_CHAIR) {
    throw new Error('Cover letter is not pending department chair signature');
  }

  if (entry.coverLetter.departmentChairSigned) {
    throw new Error('Cover letter has already been signed by department chair');
  }

  // Update the cover letter with department chair signature
  await prisma.coverLetter.update({
    where: { id: entry.coverLetter.id },
    data: {
      departmentChairSigned: true,
      departmentChairSignedBy: chairId,
      departmentChairSignedAt: new Date(),
      stage: CoverLetterStage.PENDING_FACULTY_SECRETARY
    }
  });

  // Get the updated entry with cover letter
  const updatedEntry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  return toSignCoverLetterResponseDto(updatedEntry!, 'Cover letter signed successfully and forwarded to Faculty Secretary');
};
