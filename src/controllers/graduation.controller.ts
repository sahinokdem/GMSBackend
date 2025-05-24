import { Request, Response } from 'express';
import * as graduationService from '../services/graduation.service';
import { GenerateCoverLetterDto } from '../dtos/graduation.dto';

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

//TO:DO - Will refactored and implemented later
// export const exportGraduationList = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const { format, graduationListId, includeHeaders } = req.body;
    
//     const { fileName, filePath } = await graduationService.exportGraduationList({
//       format,
//       graduationListId,
//       includeHeaders,
//     });
    
//     res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
//     res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    
//     const fileStream = fs.createReadStream(filePath);
//     fileStream.pipe(res);
    
//     // Delete the file after sending
//     fileStream.on('end', () => {
//       fs.unlinkSync(filePath);
//     });
//   } catch (error) {
//     if (error instanceof Error) {
//       res.status(400).json({ message: error.message });
//     } else {
//       res.status(500).json({ message: 'Internal server error' });
//     }
//   }
// };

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
