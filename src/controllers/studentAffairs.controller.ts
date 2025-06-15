import { Request, Response } from 'express';
import * as studentAffairsService from '../services/studentAffairs.service';
import { GraduationRankingsResponseDto } from '../dtos/studentAffairs.dto'

/**
 * GET /api/student-affairs/cover-letters
 * Get all cover letters pending student affairs signature from faculty secretaries
 * Query param: department (optional) - filter by specific department
 */
export const getCoverLettersFromFaculties = async (req: Request, res: Response): Promise<void> => {
  try {
    const department = req.query.department as string;
    const result = await studentAffairsService.getCoverLettersFromFaculties(department);
    res.json(result);
  } catch (error) {
    console.error('Error getting cover letters for student affairs:', error);
    if (error instanceof Error) {
      res.status(400).json({ 
        error: 'Failed to get cover letters', 
        details: error.message 
      });
    } else {
      res.status(500).json({ 
        error: 'Failed to get cover letters', 
        details: 'Unknown error occurred' 
      });
    }
  }
};

/**
 * GET /api/student-affairs/cover-letters/:id
 * Get a specific cover letter by ID for student affairs review
 */
export const getCoverLetterById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await studentAffairsService.getCoverLetterById(id);
    res.json(result);
  } catch (error) {
    console.error('Error getting cover letter by ID:', error);
    if (error instanceof Error) {
      res.status(400).json({ 
        error: 'Failed to get cover letter', 
        details: error.message 
      });
    } else {
      res.status(500).json({ 
        error: 'Failed to get cover letter', 
        details: 'Unknown error occurred' 
      });
    }
  }
};

/**
 * POST /api/student-affairs/cover-letters/:id/sign
 * Sign a cover letter as student affairs - final signature
 */
export const signCoverLetter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const studentAffairsId = req.userId!; // From auth middleware

    if (!studentAffairsId) {
      res.status(401).json({ 
        error: 'Authentication required', 
        details: 'Student affairs ID not found in request' 
      });
      return;
    }

    const result = await studentAffairsService.signCoverLetter(id, studentAffairsId);
    res.json(result);
  } catch (error) {
    console.error('Error signing cover letter:', error);
    if (error instanceof Error) {
      res.status(400).json({ 
        error: 'Failed to sign cover letter', 
        details: error.message 
      });
    } else {
      res.status(500).json({ 
        error: 'Failed to sign cover letter', 
        details: 'Unknown error occurred' 
      });
    }
  }
};

export const getAllGraduationRankings = async (req: Request, res: Response): Promise<void> => {
  try {
    const rankings = await studentAffairsService.getAllRankedGraduationEntries();
    
    const response: GraduationRankingsResponseDto = {
      data: rankings,
      meta: {
        total: rankings.length,
      }
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching all graduation rankings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};