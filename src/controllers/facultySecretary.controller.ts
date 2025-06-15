import { Request, Response } from 'express';
import * as facultySecretaryService from '../services/facultySecretary.service';
import { GraduationRankingsResponseDto } from '../dtos/facultySecretary.dto';

/**
 * GET /api/faculty-secretary/cover-letters
 * Get all cover letters pending faculty secretary signature from department chairs
 * Query param: department (optional) - filter by specific department
 */
export const getCoverLettersFromDepChairs = async (req: Request, res: Response): Promise<void> => {
  try {
    const department = req.query.department as string;
    const result = await facultySecretaryService.getCoverLettersFromDepChairs(department);
    res.json(result);
  } catch (error) {
    console.error('Error getting cover letters for faculty secretary:', error);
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
 * GET /api/faculty-secretary/cover-letters/:id
 * Get a specific cover letter by ID for faculty secretary review
 */
export const getCoverLetterById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await facultySecretaryService.getCoverLetterById(id);
    res.json(result);
  } catch (error) {
    console.error('Error getting cover letter by ID:', error);
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        res.status(404).json({ 
          error: 'Cover letter not found', 
          details: error.message 
        });
      } else if (error.message.includes('not pending') || error.message.includes('not been')) {
        res.status(400).json({ 
          error: 'Cover letter not available for faculty secretary review', 
          details: error.message 
        });
      } else {
        res.status(400).json({ 
          error: 'Failed to get cover letter', 
          details: error.message 
        });
      }
    } else {
      res.status(500).json({ 
        error: 'Failed to get cover letter', 
        details: 'Unknown error occurred' 
      });
    }
  }
};

/**
 * POST /api/faculty-secretary/cover-letters/:id/sign
 * Sign a cover letter as faculty secretary
 */
export const signCoverLetter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const facultySecretaryId = req.userId!; // From auth middleware

    if (!facultySecretaryId) {
      res.status(401).json({ 
        error: 'Authentication required', 
        details: 'Faculty secretary ID not found in request' 
      });
      return;
    }

    const result = await facultySecretaryService.signCoverLetter(id, facultySecretaryId);
    res.json(result);
  } catch (error) {
    console.error('Error signing cover letter:', error);
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        res.status(404).json({ 
          error: 'Cover letter not found', 
          details: error.message 
        });
      } else if (error.message.includes('not pending') || error.message.includes('must be') || error.message.includes('already been')) {
        res.status(400).json({ 
          error: 'Cover letter cannot be signed', 
          details: error.message 
        });
      } else {
        res.status(400).json({ 
          error: 'Failed to sign cover letter', 
          details: error.message 
        });
      }
    } else {
      res.status(500).json({ 
        error: 'Failed to sign cover letter', 
        details: 'Unknown error occurred' 
      });
    }
  }
};

export const getGraduationRankingsByFaculty = async (req: Request, res: Response): Promise<void> => {
  try {
    const facultyId = req.params.facultyId;
    
    if (!facultyId) {
      res.status(400).json({ message: 'facultyId is required' });
      return;
    }

    // Add UUID validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(facultyId)) {
      res.status(400).json({ message: 'Invalid facultyId format' });
      return;
    }
    
    const rankings = await facultySecretaryService.getRankedGraduationEntriesByFaculty(facultyId);
    
    const response: GraduationRankingsResponseDto = {
      data: rankings,
      meta: {
        total: rankings.length,
        facultyId: facultyId
      }
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching faculty rankings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};