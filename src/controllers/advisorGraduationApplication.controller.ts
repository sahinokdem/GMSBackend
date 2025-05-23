import { Request, Response } from 'express';
import * as graduationApplicationService from '../services/advisorGraduationApplication.service';
import { ApplicationStatus } from '@prisma/client';

export const getPendingApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    const applications = await graduationApplicationService.getPendingApplications();
    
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

export const getApplicationDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const applicationDetails = await graduationApplicationService.getApplicationDetails(id);
    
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
    const { status } = req.params;
    
    if (!Object.values(ApplicationStatus).includes(status as ApplicationStatus)) {
      res.status(400).json({ message: 'Invalid application status' });
      return;
    }
    
    const applications = await graduationApplicationService.getApplicationsByStatus(status as ApplicationStatus);
    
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