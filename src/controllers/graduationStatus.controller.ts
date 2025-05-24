import { Request, Response } from 'express';
import { GraduationStatusService } from '../services/graduationStatus.service';

export class GraduationStatusController {
  private graduationStatusService: GraduationStatusService;

  constructor() {
    this.graduationStatusService = new GraduationStatusService();
  }

  async getStatus(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      const studentId = req.user.studentId;
      const status = await this.graduationStatusService.getStudentGraduationStatus(studentId);
      res.json(status);
    } catch (error) {
      res.status(500).json({
        message: error instanceof Error ? error.message : 'An unknown error occurred',
        errorCode: 'GRADUATION_STATUS_ERROR',
        timestamp: new Date(),
      });
    }
  }
} 