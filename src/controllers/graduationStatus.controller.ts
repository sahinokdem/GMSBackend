import { Request, Response } from 'express';
import * as graduationStatusService from '../services/graduationStatus.service';

export const getStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    if (!studentId) {
      res.status(400).json({ message: 'Student ID is required' });
      return;
    }

    const status = await graduationStatusService.getStudentGraduationStatus(studentId);
    res.status(200).json(status);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'No graduation entry found for this student') {
        res.status(404).json({ message: error.message });
      } else {
        res.status(400).json({ message: error.message });
      }
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}; 