import { Request, Response } from 'express';
import { submitApplication as submitApplicationService } from '../services/studentGraduationApplication.service';
import { getGraduationApplicationDetails } from '../services/studentGraduationApplication.service';
import multer from 'multer';
const upload = multer();

export const submitApplication = async (req: Request, res: Response): Promise<void> => {
  try {
    const { departmentName } = req.body;                  // bu, GraduationApplicationSubmitDto’nun tek alanı
    const transcriptBuffer = req.file?.buffer;            // dosya burada
    if (!transcriptBuffer) {
      res.status(400).json({ message: 'Transcript file is required' });
      return;
    }
    const userId = req.userId!;
    const application = await submitApplicationService(
      { departmentName },   // DTO’ya uygun
      userId,
      transcriptBuffer       // Buffer’ı ayrı parametre olarak geçiriyoruz
    );
    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    res.status(500).json({ message: errorMessage });
  }
};


export const getApplicationDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;

    const application = await getGraduationApplicationDetails(userId);

    res.status(200).json(application);
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};