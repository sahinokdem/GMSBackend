import * as xlsx from 'xlsx';
import { Express } from 'express';
import { PrismaClient, Curriculum } from '@prisma/client';
const prisma = new PrismaClient();

export const processCurriculumFile = async (file: Express.Multer.File): Promise<any> => {
  try {
    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    validateCurriculumData(data);

    // Save the validated data to the database
    await prisma.curriculum.createMany({
        data: data.map((item: any) => ({
            courseCode: item.courseCode,
            courseName: item.courseName,
            credits: item.credits,
        })),
        skipDuplicates: true, // courseCode unique olduğundan aynılar atlanır
        });
      

    return { totalRecords: data.length };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error('Failed to process curriculum file: ' + error.message);
    } else {
      throw new Error('Failed to process curriculum file: Unknown error occurred.');
    }
  }
};

const validateCurriculumData = (data: any[]): void => {
  if (!data || data.length === 0) {
    throw new Error('The uploaded file is empty or invalid.');
  }

  const courseCodes = new Set();
  data.forEach((row, index) => {
    if (!row.courseCode || !row.courseName || !row.credits) {
      throw new Error(`Missing required fields in row ${index + 1}`);
    }

    if (courseCodes.has(row.courseCode)) {
      throw new Error(`Duplicate course code found: ${row.courseCode}`);
    }
    courseCodes.add(row.courseCode);

    if (typeof row.credits !== 'number' || row.credits <= 0) {
      throw new Error(`Invalid credit value in row ${index + 1}`);
    }
  });
};
