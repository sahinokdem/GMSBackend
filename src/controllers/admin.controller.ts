import { Request, Response } from 'express';
import { parseCsvBuffer } from '../services/csv.service';
import { bulkCreateAllowedUsers } from '../services/user.service';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const uploadCsvMiddleware = upload.single('csvFile');

export const uploadAllowedUsers = async (req: Request, res: Response): Promise<void> => {
  try {

    if (!req.file) {
      res.status(400).json({ error: 'No CSV file uploaded' });
      return;
    }

    const allowedUsers = await parseCsvBuffer(req.file.buffer);

    if (allowedUsers.length === 0) {
      res.status(400).json({ error: 'CSV file is empty or contains no valid data' });
      return;
    }

    const createdCount = await bulkCreateAllowedUsers(allowedUsers);

    res.status(200).json({
      message: 'Allowed users uploaded successfully',
      totalProcessed: allowedUsers.length,
      created: createdCount,
    });
  } catch (error) {
    console.error('Error uploading allowed users:', error);
    res.status(500).json({ 
      error: 'Failed to upload allowed users',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
