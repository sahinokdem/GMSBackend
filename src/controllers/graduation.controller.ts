import { Request, Response } from 'express';
import * as graduationService from '../services/graduation.service';
import * as fs from 'fs';
import { GenerateCoverLetterDto, MapToGraduationEntryDto, GraduationRankingsResponseDto} from '../dtos/graduation.dto';

export const uploadCurriculum = async (req: Request, res: Response): Promise<void> => {
  try {
    const fileBuffer = req.file?.buffer;

    if (!fileBuffer) {
      res.status(400).json({ message: 'Curriculum file is required' });
      return;
    }

    // Validate file size (e.g., max 10MB)
    if (fileBuffer.length > 10 * 1024 * 1024) {
      res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
      return;
    }

    const { curriculumCourses } = await graduationService.fetchCurriculumDataService(fileBuffer);

    if (!curriculumCourses || curriculumCourses.length === 0) {
      res.status(400).json({ message: 'No courses found in the curriculum' });
      return;
    }

    res.status(200).json({
      message: 'Curriculum processed successfully',
      curriculumCourses,
    });

  } catch (error) {
    console.error('Upload curriculum error:', error);
    
    // More specific error handling
    let statusCode = 500;
    let message = 'Internal server error';

    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        statusCode = 408;
        message = 'Request timeout - PDF processing took too long';
      } else if (error.message.includes('Failed to start Python process')) {
        statusCode = 500;
        message = 'Service temporarily unavailable';
      } else if (error.message.includes('Invalid response format')) {
        statusCode = 422;
        message = 'Unable to process PDF content';
      } else {
        message = error.message;
      }
    }

    res.status(statusCode).json({ message });
  }
};

export const getCoverLetterData = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const data = await graduationService.getCoverLetterAutoFill(id);
    res.status(200).json(data);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Graduation entry not found') {
        res.status(404).json({ message: error.message });
      } else {
        res.status(400).json({ message: error.message });
      }
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const generateCoverLetter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { notes }: GenerateCoverLetterDto = req.body;

    if (!notes) {
      res.status(400).json({ message: 'Notes are required' });
      return;
    }

    const result = await graduationService.generateCoverLetter(id, notes);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Graduation entry not found') {
        res.status(404).json({ message: error.message });
      } else if (error.message === 'Graduation entry must be APPROVED to generate cover letter') {
        res.status(400).json({ message: error.message });
      } else {
        res.status(400).json({ message: error.message });
      }
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};


export const createGraduationList = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }
    
    const userId = req.userId!;
    const { name, description } = req.body;
    
    if (!name) {
      res.status(400).json({ message: 'Graduation list name is required' });
      return;
    }
    
    const fileBuffer = req.file.buffer;
    const result = await graduationService.createGraduationList(fileBuffer, name, description, userId);
    
    if (!result.isValid) {
      res.status(400).json({
        message: 'Invalid CSV data. Graduation list was not created.',
        validationResults: result.validationResults
      });
      return;
    }
    
    res.status(201).json({
      message: 'Graduation list created successfully',
      id: result.id,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const getGraduationList = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const graduationList = await graduationService.getGraduationList(id);
    
    res.status(200).json(graduationList);
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const getAllGraduationLists = async (req: Request, res: Response): Promise<void> => {
  try {
    const lists = await graduationService.getAllGraduationLists();
    res.status(200).json(lists);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const exportGraduationList = async (req: Request, res: Response): Promise<void> => {
  try {
    const { graduationListId, includeHeaders } = req.body;

    const { fileName, filePath } = await graduationService.exportGraduationList({
      format: 'csv', //TO-DO: Further xlsx format will be implemented
      graduationListId,
      includeHeaders,
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    // Delete the file after sending
    fileStream.on('end', () => {
      fs.unlinkSync(filePath);
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

// Update graduation entry with restricted status updates
export const updateGraduationEntry = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const entryData = req.body;

    // Make sure ID is included
    if (!id) {
      res.status(400).json({ message: 'Entry ID is required' });
      return;
    }

    // If status is provided, ensure it's only UNDER_REVIEW or PENDING_ISSUES
    if (entryData.status &&
        entryData.status !== 'UNDER_REVIEW' &&
        entryData.status !== 'PENDING_ISSUES') {
      res.status(400).json({
        message: 'Status can only be updated to UNDER_REVIEW or PENDING_ISSUES',
        errors: [{ field: 'status', message: 'Invalid status value' }]
      });
      return;
    }

    const result = await graduationService.updateGraduationEntry(id, entryData);

    if (!result.isValid) {
      res.status(400).json({
        message: 'Invalid graduation entry data',
        errors: result.errors
      });
      return;
    }

    res.status(200).json({
      message: 'Graduation entry updated successfully',
      entry: result.updatedEntry
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

// Delete graduation entry problems dep_Sec
export const deleteGraduationEntry = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({ message: 'Entry ID is required' });
      return;
    }

    const result = await graduationService.deleteGraduationEntry(id);

    if (!result) {
      res.status(404).json({ message: 'Graduation entry not found' });
      return;
    }

    res.status(200).json({
      message: 'Graduation entry deleted successfully'
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

// Validate graduation entry problems --- Might be just done with FE -- might be deprecated
export const validateGraduationEntryFields = async (req: Request, res: Response): Promise<void> => {
  try {
    const entryData = req.body;
    const validationResult = graduationService.validateGraduationEntryUpdate(entryData);

    res.status(200).json(validationResult);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

// Rename function to approveGraduationList
export const approveGraduationList = async (req: Request, res: Response): Promise<void> => {
  try {
    const { graduationListId } = req.params;

    if (!graduationListId) {
      res.status(400).json({ message: 'Graduation list ID is required' });
      return;
    }

    const result = await graduationService.approveGraduationList(graduationListId);

    if (!result.success) {
      // If there are validation errors, return them
      if (result.invalidEntries) {
        res.status(400).json({
          message: result.message,
          invalidEntries: result.invalidEntries
        });
      } else {
        res.status(400).json({ message: result.message });
      }
      return;
    }

    res.status(200).json({
      message: 'Graduation list approved successfully'
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const getGraduationRankingsByDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const departmentId = req.params.departmentId;
    
    if (!departmentId) {
      res.status(400).json({ message: 'departmentId is required' });
      return;
    }

    const rankings = await graduationService.getRankedGraduationEntriesByDepartment(departmentId);
    
    const response: GraduationRankingsResponseDto = {
      data: rankings,
      meta: {
        total: rankings.length,
        departmentId: departmentId
      }
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching rankings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getApprovedApplications = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await graduationService.getApprovedApplications();
    
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const mapApplicationToGraduationEntry = async (req: Request, res: Response): Promise<void> => {
  try {
    const { applicationId, graduationListId }: MapToGraduationEntryDto = req.body;

    if (!applicationId) {
      res.status(400).json({ message: 'Application ID is required' });
      return;
    }

    if (!graduationListId) {
      res.status(400).json({ message: 'Graduation list ID is required' });
      return;
    }

    const result = await graduationService.mapApplicationToGraduationEntry(applicationId, graduationListId);
    
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};