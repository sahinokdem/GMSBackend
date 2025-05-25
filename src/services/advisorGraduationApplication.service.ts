import { PrismaClient, ApplicationStatus, GraduationApplication } from '@prisma/client';
import { 
  ApplicationReviewDto, 
  GraduationApplicationDetailDto,
  GraduationApplicationDto,
  UpdateStudentInfoDto,
  StudentSearchParamsDto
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

// New methods for student info management

export const searchStudents = async (params: StudentSearchParamsDto): Promise<{
  applications: GraduationApplicationDto[],
  total: number,
  page: number,
  limit: number
}> => {
  const page = params.page || 1;
  const limit = params.limit || 10;
  const skip = (page - 1) * limit;
  
  let whereClause: any = {};
  
  if (params.query) {
    whereClause = {
      OR: [
        { studentId: { contains: params.query, mode: 'insensitive' } },
        { studentName: { contains: params.query, mode: 'insensitive' } },
        { studentLastName: { contains: params.query, mode: 'insensitive' } },
        { departmentName: { contains: params.query, mode: 'insensitive' } }
      ]
    };
  }
  
  if (params.departmentId) {
    whereClause.departmentId = params.departmentId;
  }
  
  const [applications, total] = await Promise.all([
    prisma.graduationApplication.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' }
    }),
    prisma.graduationApplication.count({ where: whereClause })
  ]);
  
  return {
    applications: applications.map(toGraduationApplicationDto),
    total,
    page,
    limit
  };
};

export const updateStudentInfo = async (
  applicationId: string, 
  advisorId: string, 
  updateData: UpdateStudentInfoDto
): Promise<GraduationApplicationDetailDto> => {
  // Get current application data
  const currentApplication = await prisma.graduationApplication.findUnique({
    where: { id: applicationId }
  });
  
  if (!currentApplication) {
    throw new Error('Graduation application not found');
  }
  
  // Extract reason and other update fields
  const { reason, ...updateFields } = updateData;
  
  // Filter out undefined fields
  const filteredUpdateFields = Object.fromEntries(
    Object.entries(updateFields).filter(([_, v]) => v !== undefined)
  );
  
  if (Object.keys(filteredUpdateFields).length === 0) {
    throw new Error('No fields to update');
  }
  
  // Format current date for the feedback
  const currentDate = new Date().toISOString().split('T')[0];
  
  // Prepare feedback with the update reason
  const existingFeedback = currentApplication.feedback || '';
  const updatedFeedback = `${existingFeedback}\n[${currentDate}] Information updated by advisor: ${reason}`;
  
  // Update application with new values and feedback
  const updatedApplication = await prisma.graduationApplication.update({
    where: { id: applicationId },
    data: {
      ...filteredUpdateFields,
      advisorId,
      reviewDate: new Date(),
      feedback: updatedFeedback.trim()
    }
  });
  
  return toGraduationApplicationDetailDto(updatedApplication);
};

export const getApplicationsByAdvisor = async (advisorId: string): Promise<GraduationApplicationDto[]> => {
  const applications = await prisma.graduationApplication.findMany({
    where: { advisorId },
    orderBy: { updatedAt: 'desc' }
  });
  
  return applications.map(toGraduationApplicationDto);
};