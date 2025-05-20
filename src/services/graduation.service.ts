import { PrismaClient } from '@prisma/client';
import * as csv from 'csv-parser';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
import * as ExcelJS from 'exceljs';
import { createObjectCsvWriter } from 'csv-writer';

import { 
  CreateGraduationListDto,
  ExportOptionsDto, 
  GraduationEntryDto, 
  ImportValidationErrorDto, 
  ImportValidationResultDto, 
  ProgramType 
} from '../dtos/graduation.dto';
import { toGraduationEntryDto, toGraduationListDto } from '../mappers/graduation.mapper';

const prisma = new PrismaClient();

export const validateCsvImport = async (fileBuffer: Buffer): Promise<ImportValidationResultDto> => {
  const results: GraduationEntryDto[] = [];
  const errors: ImportValidationErrorDto[] = [];
  
  return new Promise((resolve) => {
    const readableStream = new Readable();
    readableStream.push(fileBuffer);
    readableStream.push(null);
    
    let rowIndex = 0;
    
    readableStream
      .pipe(csv())
      .on('data', (data) => {
        rowIndex++;
        const rowErrors: { field: string; message: string }[] = [];
        
        // Validate required fields
        if (!data.studentId) rowErrors.push({ field: 'studentId', message: 'Student ID is required' });
        if (!data.studentName) rowErrors.push({ field: 'studentName', message: 'Student name is required' });
        if (!data.studentLastName) rowErrors.push({ field: 'studentLastName', message: 'Student last name is required' });
        
        // Validate GPA
        const gpa = parseFloat(data.gpa);
        if (isNaN(gpa) || gpa < 0 || gpa > 4) {
          rowErrors.push({ field: 'gpa', message: 'GPA must be a number between 0 and 4' });
        }
        
        // Validate graduation date
        const graduationDate = new Date(data.graduationDate);
        if (isNaN(graduationDate.getTime())) {
          rowErrors.push({ field: 'graduationDate', message: 'Invalid graduation date format' });
        }
        
        // Validate credits earned
        const creditsEarned = parseInt(data.creditsEarned);
        if (isNaN(creditsEarned) || creditsEarned < 0) {
          rowErrors.push({ field: 'creditsEarned', message: 'Credits earned must be a positive number' });
        }
        
        // Validate program type
        if (!Object.values(ProgramType).includes(data.programType as ProgramType)) {
          rowErrors.push({ field: 'programType', message: 'Invalid program type' });
        }
        
        if (rowErrors.length > 0) {
          errors.push({ row: rowIndex, errors: rowErrors });
        } else {
          // If validation passes, add to results
          results.push({
            studentId: data.studentId,
            studentName: data.studentName,
            studentLastName: data.studentLastName,
            gpa,
            graduationDate,
            department: data.department,
            programType: data.programType as ProgramType,
            creditsEarned,
            notes: data.notes,
          });
        }
      })
      .on('end', () => {
        resolve({
          isValid: errors.length === 0,
          errors,
          validEntries: results,
          summary: {
            total: rowIndex,
            valid: results.length,
            invalid: errors.length,
          },
        });
      });
  });
};

export const createGraduationList = async (
  data: CreateGraduationListDto, 
  userId: string
): Promise<{ id: string }> => {
  return prisma.$transaction(async (tx) => {
    // Create the graduation list
    const graduationList = await tx.graduationList.create({
      data: {
        name: data.name,
        description: data.description,
        createdBy: userId,
      },
    });
    
    // Create the graduation entries
    await tx.graduationEntry.createMany({
      data: data.entries.map(entry => ({
        studentId: entry.studentId,
        studentName: entry.studentName,
        studentLastName: entry.studentLastName,
        gpa: entry.gpa,
        graduationDate: new Date(entry.graduationDate),
        department: entry.department,
        programType: entry.programType,
        creditsEarned: entry.creditsEarned,
        notes: entry.notes,
        graduationListId: graduationList.id,
      })),
    });
    
    return { id: graduationList.id };
  });
};

export const getGraduationList = async (id: string) => {
  const graduationList = await prisma.graduationList.findUnique({
    where: { id },
    include: { entries: true },
  });
  
  if (!graduationList) {
    throw new Error('Graduation list not found');
  }
  
  return toGraduationListDto(graduationList);
};

export const exportGraduationList = async (
  options: ExportOptionsDto
): Promise<{ fileName: string; filePath: string }> => {
  const { graduationListId, format, includeHeaders = true } = options;
  
  // Get graduation list
  const graduationList = await prisma.graduationList.findUnique({
    where: { id: graduationListId },
    include: { entries: true },
  });
  
  if (!graduationList) {
    throw new Error('Graduation list not found');
  }
  
  const fileName = `graduation_list_${graduationList.id}_${new Date().toISOString().split('T')[0]}.${format}`;
  const tempDir = path.join(__dirname, '../../temp');
  
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  const filePath = path.join(tempDir, fileName);
  
  // Format graduation entries
  const entries = graduationList.entries.map(entry => ({
    studentId: entry.studentId,
    studentName: entry.studentName,
    studentLastName: entry.studentLastName,
    gpa: entry.gpa,
    graduationDate: entry.graduationDate.toISOString().split('T')[0],
    department: entry.department,
    programType: entry.programType,
    creditsEarned: entry.creditsEarned,
    status: entry.status,
    notes: entry.notes || '',
  }));
  
  if (format === 'csv') {
    // Write to CSV
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: 'studentId', title: 'Student ID' },
        { id: 'studentName', title: 'First Name' },
        { id: 'studentLastName', title: 'Last Name' },
        { id: 'gpa', title: 'GPA' },
        { id: 'graduationDate', title: 'Graduation Date' },
        { id: 'department', title: 'Department' },
        { id: 'programType', title: 'Program Type' },
        { id: 'creditsEarned', title: 'Credits Earned' },
        { id: 'status', title: 'Status' },
        { id: 'notes', title: 'Notes' },
      ],
    });
    
    await csvWriter.writeRecords(entries);
  } else if (format === 'excel') {
    // Write to Excel
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Graduation List');
    
    // Add headers
    if (includeHeaders) {
      worksheet.addRow([
        'Student ID',
        'First Name',
        'Last Name',
        'GPA',
        'Graduation Date',
        'Department',
        'Program Type',
        'Credits Earned',
        'Status',
        'Notes',
      ]);
    }
    
    // Add data
    entries.forEach(entry => {
      worksheet.addRow([
        entry.studentId,
        entry.studentName,
        entry.studentLastName,
        entry.gpa,
        entry.graduationDate,
        entry.department,
        entry.programType,
        entry.creditsEarned,
        entry.status,
        entry.notes,
      ]);
    });
    
    await workbook.xlsx.writeFile(filePath);
  } else {
    throw new Error('Unsupported format');
  }
  
  return { fileName, filePath };
};

export const getAllGraduationLists = async () => {
  const lists = await prisma.graduationList.findMany({
    include: {
      entries: {
        take: 0, // Don't include entries for the list view
      },
      _count: {
        select: { entries: true },
      },
    },
  });
  
  return lists.map(list => ({
    id: list.id,
    name: list.name,
    description: list.description,
    createdAt: list.createdAt,
    entriesCount: list._count.entries,
  }));
};
