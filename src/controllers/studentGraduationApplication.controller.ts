import { Request, Response } from 'express';
import * as studentGraduationApplicationService from '../services/studentGraduationApplication.service';
import { GraduationApplicationSubmitDto } from '../dtos/studentGraduationApplication.dto';

export const submitApplication = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const applicationData: GraduationApplicationSubmitDto = req.body;

    // Validate required fields for submission
    if (!applicationData.studentId) {
      res.status(400).json({ message: 'Student ID is required' });
      return;
    }

    if (!applicationData.gpaOverall) {
      res.status(400).json({ message: 'GPA is required' });
      return;
    }

    if (typeof applicationData.totalCredits !== 'number' || applicationData.totalCredits <= 0) {
      res.status(400).json({ message: 'Total credits is required and must be a positive number' });
      return;
    }

    if (!applicationData.departmentId || !applicationData.departmentName) {
      res.status(400).json({ message: 'Department information is required' });
      return;
    }

    const result = await studentGraduationApplicationService.submitApplication(
      applicationData,
      userId
    );

    res.status(201).json({
      message: 'Graduation application submitted successfully',
      application: result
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
    const userId = req.userId!;

    const application = await studentGraduationApplicationService.getApplicationDetails(userId);

    res.status(200).json(application);
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};
