import { PrismaClient, GraduationStatus, CoverLetterStage } from '@prisma/client';
import { StudentAffairsCoverLetterDto, StudentAffairsCoverLetterListDto, StudentAffairsSignCoverLetterResponseDto, GraduationRankingDto} from '../dtos/studentAffairs.dto';
import { toStudentAffairsCoverLetterDto, toStudentAffairsSignCoverLetterResponseDto } from '../mappers/studentAffairs.mapper';
import { toGraduationEntryDto } from '../mappers/graduation.mapper';

const prisma = new PrismaClient();

/**
 * Get all cover letters pending student affairs signature from faculty secretaries
 * Returns entries with status COMPLETED and stage PENDING_STUDENT_AFFAIRS
 * Student affairs can have cover letters from multiple faculties
 */
export const getCoverLettersFromFaculties = async (department?: string): Promise<StudentAffairsCoverLetterListDto> => {
  const whereClause: any = {
    status: GraduationStatus.COMPLETED,
    coverLetter: {
      stage: CoverLetterStage.PENDING_STUDENT_AFFAIRS,
      departmentChairSigned: true, // Ensure it's been signed by department chair
      facultySecretary: true, // Ensure it's been signed by faculty secretary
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

  const coverLetters = entries.map(toStudentAffairsCoverLetterDto);

  return {
    coverLetters,
    total: coverLetters.length
  };
};

/**
 * Get a specific cover letter by ID for student affairs review
 */
export const getCoverLetterById = async (entryId: string): Promise<StudentAffairsCoverLetterDto> => {
  const entry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  if (entry.status !== GraduationStatus.COMPLETED) {
    throw new Error('Cover letter must be generated before it can be reviewed');
  }

  if (!entry.coverLetter) {
    throw new Error('Cover letter has not been generated yet');
  }

  if (entry.coverLetter.stage !== CoverLetterStage.PENDING_STUDENT_AFFAIRS) {
    throw new Error('Cover letter is not pending student affairs signature');
  }

  if (!entry.coverLetter.departmentChairSigned) {
    throw new Error('Cover letter has not been signed by department chair yet');
  }

  if (!entry.coverLetter.facultySecretary) {
    throw new Error('Cover letter has not been signed by faculty secretary yet');
  }

  return toStudentAffairsCoverLetterDto(entry);
};

/**
 * Sign a cover letter as student affairs - final signature
 */
export const signCoverLetter = async (entryId: string, studentAffairsId: string): Promise<StudentAffairsSignCoverLetterResponseDto> => {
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

  if (entry.coverLetter.stage !== CoverLetterStage.PENDING_STUDENT_AFFAIRS) {
    throw new Error('Cover letter is not pending student affairs signature');
  }

  if (!entry.coverLetter.departmentChairSigned) {
    throw new Error('Cover letter must be signed by department chair first');
  }

  if (!entry.coverLetter.facultySecretary) {
    throw new Error('Cover letter must be signed by faculty secretary first');
  }

  if (entry.coverLetter.studentAffairsSigned) {
    throw new Error('Cover letter has already been signed by student affairs');
  }

  // Update the cover letter with student affairs signature - final signature
  await prisma.coverLetter.update({
    where: { id: entry.coverLetter.id },
    data: {
      studentAffairsSigned: true,
      studentAffairsSignedBy: studentAffairsId,
      studentAffairsSignedAt: new Date(),
      stage: CoverLetterStage.FULLY_SIGNED,
      isFullySigned: true,
      completedAt: new Date()
    }
  });

  // Get the updated entry with cover letter
  const updatedEntry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  return toStudentAffairsSignCoverLetterResponseDto(updatedEntry!, 'Cover letter signed successfully - fully completed');
};

export const getAllRankedGraduationEntries = async (): Promise<GraduationRankingDto[]> => {
  const entries = await prisma.graduationEntry.findMany({
    include: {
      coverLetter: true,
    },
    orderBy: {
      gpa: 'desc',
    },
  });

  return entries.map((entry, index) => {
    const graduationEntryDto = toGraduationEntryDto(entry);
    
    return {
      ...graduationEntryDto,
      rank: index + 1,
    };
  });
};