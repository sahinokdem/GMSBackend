import { PrismaClient, ApplicationStatus, GraduationApplication } from '@prisma/client';
import { 
  ApplicationReviewDto, 
  GraduationApplicationDetailDto,
  GraduationApplicationDto
} from '../dtos/advisorGraduationApplication.dto';
import { toGraduationApplicationDto, toGraduationApplicationDetailDto } from '../mappers/advisorGraduationApplication.mapper';

const prisma = new PrismaClient();

export const getPendingApplications = async (): Promise<GraduationApplicationDto[]> => {
  const applications = await prisma.graduationApplication.findMany({
    where: {
      status: ApplicationStatus.PENDING,
    },
    orderBy: {
      submissionDate: 'asc',
    },
  });
  
  return applications.map(toGraduationApplicationDto);
};

export const getApplicationDetails = async (applicationId: string): Promise<GraduationApplicationDetailDto> => {
  const application = await prisma.graduationApplication.findUnique({
    where: { id: applicationId },
  });
  
  if (!application) {
    throw new Error('Graduation application not found');
  }
  
  return toGraduationApplicationDetailDto(application);
};

export const reviewApplication = async (reviewData: ApplicationReviewDto): Promise<GraduationApplicationDto> => {
  const { applicationId, advisorId, status, feedback } = reviewData;
  
  // Verify application exists
  const application = await prisma.graduationApplication.findUnique({
    where: { id: applicationId },
  });
  
  if (!application) {
    throw new Error('Graduation application not found');
  }
  
  // Update application status and details
  const updatedApplication = await prisma.graduationApplication.update({
    where: { id: applicationId },
    data: {
      status,
      advisorId,
      reviewDate: new Date(),
      feedback,
    },
  });
  
  // TODO: Implement notification logic here
  // - Notify student about status change
  // - Forward to department secretary if approved
  
  return toGraduationApplicationDto(updatedApplication);
};

export const getApplicationsByStatus = async (status: ApplicationStatus): Promise<GraduationApplicationDto[]> => {
  const applications = await prisma.graduationApplication.findMany({
    where: { status },
    orderBy: { submissionDate: 'asc' },
  });
  
  return applications.map(toGraduationApplicationDto);
};