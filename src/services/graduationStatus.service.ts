import { PrismaClient, ApplicationStatus } from '@prisma/client';
import { GraduationStatusResponseDto } from '../dtos/graduationStatus.dto';

export class GraduationStatusService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async getStudentGraduationStatus(studentId: string): Promise<GraduationStatusResponseDto> {
    try {
      const application = await this.prisma.graduationApplication.findFirst({
        where: {
          studentId: studentId,
        },
        include: {
          student: true,
        },
      });

      if (!application) {
        throw new Error('No graduation application found for this student');
      }

      // Mock department contact info (you should store this in your database)
      const departmentContactInfo = {
        email: `${application.departmentName.toLowerCase()}@university.edu`,
        phone: '123-456-7890',
        office: 'Department Building, Room 101',
      };

      return {
        id: application.id,
        status: application.status,
        submissionDate: application.submissionDate,
        reviewDate: application.reviewDate ?? undefined,
        feedback: application.feedback ?? undefined,
        departmentName: application.departmentName,
        lastUpdated: application.updatedAt,
        departmentContactInfo,
        pendingTasks: this.getPendingTasks(application.status),
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      throw new Error(`Failed to retrieve graduation status: ${errorMessage}`);
    }
  }

  private getPendingTasks(status: ApplicationStatus): string[] {
    const taskMap = {
      PENDING: ['Waiting for initial review by advisor'],
      UNDER_REVIEW: ['Application is being reviewed by department'],
      RETURNED_FOR_REVISION: ['Update application based on feedback', 'Resubmit application'],
      REJECTED: ['Contact department for appeal process', 'Submit new application if eligible'],
      APPROVED: [],
    };

    return taskMap[status] || [];
  }
} 