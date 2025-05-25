import { PrismaClient, ApplicationStatus, GraduationApplication } from '@prisma/client';
import { 
  GraduationApplicationSubmitDto, 
  GraduationApplicationResponseDto,
  GraduationApplicationDetailsDto
} from '../dtos/studentGraduationApplication.dto';
import { toGraduationApplicationResponseDto, toGraduationApplicationDetailsDto } from '../mappers/studentGraduationApplication.mapper';

const prisma = new PrismaClient();

export const submitApplication = async (
  applicationData: GraduationApplicationSubmitDto,
  userId: string
): Promise<GraduationApplicationResponseDto> => {

  const student = await prisma.student.findFirst({
    where: { userId },
    include: { 
      user: true
    }
  });
  
  if (!student) {
    throw new Error('Student profile not found');
  }

  // Check if student already has an application
  const existingApplication = await prisma.graduationApplication.findFirst({
    where: {
      studentModelId: student.id
    }
  });

  if (existingApplication) {
    throw new Error('You already have a submitted graduation application');
  }

  // Create the application with advisor ID
  const application = await prisma.graduationApplication.create({
    data: {
      studentId: student.studentId,
      studentName: student.user.firstName || '',
      studentLastName: student.user.lastName || '',
      gpaOverall: applicationData.gpaOverall,
      totalCredits: applicationData.totalCredits,
      departmentId: applicationData.departmentId,
      departmentName: applicationData.departmentName,
      status: ApplicationStatus.PENDING,
      advisorId: student.advisorId,
      studentModelId: student.id
    }
  });

  return toGraduationApplicationResponseDto(application);
};

export const getApplicationDetails = async (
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
