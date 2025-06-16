import { Request, Response } from 'express';
import * as graduationApplicationService from '../services/advisorGraduationApplication.service';
import { ApplicationStatus } from '@prisma/client';
import { StudentSearchParamsDto, UpdateStudentInfoDto } from '../dtos/advisorGraduationApplication.dto';

export const getPendingApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const applications = await graduationApplicationService.getPendingApplications(advisorId);
    
    res.status(200).json({
      applications,
      total: applications.length
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const getAllApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const applications = await graduationApplicationService.getAllApplications(advisorId);
    
    res.status(200).json({
      applications,
      total: applications.length
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getApplicationDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const { id } = req.params;
    const applicationDetails = await graduationApplicationService.getApplicationDetails(id, advisorId);
    
    res.status(200).json(applicationDetails);
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const reviewApplication = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const { applicationId, status, feedback } = req.body;
    
    if (!applicationId || !status) {
      res.status(400).json({ message: 'Application ID and status are required' });
      return;
    }
    
    if (!Object.values(ApplicationStatus).includes(status)) {
      res.status(400).json({ message: 'Invalid application status' });
      return;
    }
    
    const result = await graduationApplicationService.reviewApplication({
      applicationId,
      advisorId,
      status,
      feedback,
    });
    
    res.status(200).json({
      message: `Application ${status === ApplicationStatus.APPROVED ? 'approved' : 'updated'} successfully`,
      application: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const getApplicationsByStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const { status } = req.params;
    
    if (!Object.values(ApplicationStatus).includes(status as ApplicationStatus)) {
      res.status(400).json({ message: 'Invalid application status' });
      return;
    }
    
    const applications = await graduationApplicationService.getApplicationsByStatus(
      status as ApplicationStatus, 
      advisorId
    );
    
    res.status(200).json({
      applications,
      total: applications.length
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

// New methods for student info management

export const searchStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const searchParams: StudentSearchParamsDto = {
      query: req.query.query as string | undefined,
      departmentId: req.query.departmentId as string | undefined,
      page: req.query.page ? parseInt(req.query.page as string) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
    };
    
    const result = await graduationApplicationService.searchStudents(searchParams, advisorId);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error);
  }
};

export const updateStudentInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const { id } = req.params;
    const updateData: UpdateStudentInfoDto = req.body;
    
    // Validate required fields
    if (!updateData.reason) {
      res.status(400).json({ message: 'Reason for update is required' });
      return;
    }
    
    // Implement retry logic for technical issues
    let retryCount = 0;
    const maxRetries = 3;
    let result;
    
    while (retryCount < maxRetries) {
      try {
        result = await graduationApplicationService.updateStudentInfo(id, advisorId, updateData);
        break; // Success, exit retry loop
      } catch (error) {
        retryCount++;
        if (retryCount >= maxRetries) {
          throw error; // Max retries reached, propagate the error
        }
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
      }
    }
    
    res.status(200).json({
      message: 'Student information updated successfully',
      application: result
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getMyStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const advisorId = req.userId!;
    const applications = await graduationApplicationService.getApplicationsByAdvisor(advisorId);
    res.status(200).json({
      applications,
      total: applications.length
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Helper function to handle errors
const handleError = (res: Response, error: unknown): void => {
  if (error instanceof Error) {
    if (error.message.includes('not found')) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(400).json({ message: error.message });
    }
  } else {
    const isServerDown = process.env.NODE_ENV === 'development' 
      ? 'Server error occurred, please try again later.'
      : 'The system is currently under maintenance. Please try again later.';
      
    res.status(500).json({ message: isServerDown });
  }
};