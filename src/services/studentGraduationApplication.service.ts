import { PrismaClient, ApplicationStatus, GraduationApplication } from '@prisma/client';
import { 
  GraduationApplicationSubmitDto, 
  GraduationApplicationResponseDto,
  GraduationApplicationDetailsDto
} from '../dtos/studentGraduationApplication.dto';
import { toGraduationApplicationResponseDto, toGraduationApplicationDetailsDto } from '../mappers/studentGraduationApplication.mapper';
import { fetchStudentData } from '../services/pythonIntegration.service';

const prisma = new PrismaClient();

export const submitApplication = async (
  applicationData: GraduationApplicationSubmitDto,
  userId: string,
  transcriptBuffer: Buffer
): Promise<GraduationApplicationResponseDto> => {
  if (!userId) throw new Error('Unauthorized');

  const student = await prisma.student.findFirst({
    where: { userId },
    include: { user: true }
  });

  if (!student) throw new Error('Student profile not found');

  const { gpaOverall, totalCredits, missingCourses } = await fetchStudentData(userId, transcriptBuffer);

  const existing = await prisma.graduationApplication.findFirst({
    where: { studentModelId: student.id }
  });

  if (existing) throw new Error('You already have a submitted graduation application');

  const application = await prisma.graduationApplication.create({
    data: {
      studentId: student.studentId,
      studentName: student.user.firstName || '',
      studentLastName: student.user.lastName || '',
      gpaOverall,
      totalCredits,
      missingCourses0: missingCourses[0] || null,
      missingCourses1: missingCourses[1] || null,
      missingCourses2: missingCourses[2] || null,
      departmentName: applicationData.departmentName,
      status: ApplicationStatus.PENDING,
      advisorId: student.advisorId,
      studentModelId: student.id
    }
  });

  return toGraduationApplicationResponseDto(application);
};


export const getGraduationApplicationDetails = async (
  userId: string
): Promise<GraduationApplicationDetailsDto> => {
  const student = await prisma.student.findFirst({
    where: { userId }
  });

  if (!student) {
    throw new Error('Student profile not found');
  }

  const application = await prisma.graduationApplication.findFirst({
    where: {
      studentModelId: student.id
    }
  });

  if (!application) {
    throw new Error('Application not found');
  }

  return toGraduationApplicationDetailsDto(application);
};
