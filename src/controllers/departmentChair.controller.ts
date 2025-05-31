import { Request, Response } from 'express';
import * as departmentChairService from '../services/departmentChair.service';
import { SignCoverLetterDto } from '../dtos/departmentChair.dto';

/**
 * Get all cover letters ready for department chair review
 */
export const getCoverLetters = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await departmentChairService.getCoverLettersForReview();
    
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

/**
 * Get a specific cover letter by ID
 */
export const getCoverLetter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!id) {
      res.status(400).json({ message: 'Entry ID is required' });
      return;
    }

    const coverLetter = await departmentChairService.getCoverLetterById(id);
    
    res.status(200).json(coverLetter);    } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Graduation entry not found') {
        res.status(404).json({ message: error.message });
      } else if (error.message === 'Cover letter has not been generated yet') {
        res.status(400).json({ message: error.message });
      } else if (error.message === 'Cover letter is not pending department chair review') {
        res.status(400).json({ message: error.message });
      } else {
        res.status(400).json({ message: error.message });
      }
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

/**
 * Sign a cover letter
 */
export const signCoverLetter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const chairId = req.userId!; // From auth middleware
    
    if (!id) {
      res.status(400).json({ message: 'Entry ID is required' });
      return;
    }

    const result = await departmentChairService.signCoverLetter(id, chairId);
    
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Graduation entry not found') {
        res.status(404).json({ message: error.message });
      } else if (error.message === 'Cover letter must be generated before it can be signed') {
        res.status(400).json({ message: error.message });
      } else if (error.message === 'Cover letter is not pending department chair signature') {
        res.status(400).json({ message: error.message });
      } else if (error.message === 'Cover letter has already been signed by department chair') {
        res.status(409).json({ message: error.message });
      } else {
        res.status(400).json({ message: error.message });
      }
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};
