import { Request, Response } from 'express';
import * as curriculumService from '../services/curriculum.service';

export const importCurriculum = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const result = await curriculumService.processCurriculumFile(req.file);
    res.status(200).json({ message: 'Curriculum imported successfully', result });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};
