import { PrismaClient } from '@prisma/client';
import csvParser from 'csv-parser';
import { Readable } from 'stream';


import {  
  GraduationEntryDto, 
  ImportValidationErrorDto, 
  ImportValidationResultDto,
  CoverLetterDataDto,
  CoverLetterResponseDto
} from '../dtos/graduation.dto';
import { toGraduationListDto, toCoverLetterDataDto, toCoverLetterResponseDto } from '../mappers/graduation.mapper';

const prisma = new PrismaClient();

// GET /:id/cover-letter - Get cover letter data for auto-fill
export const getCoverLetterAutoFill = async (entryId: string): Promise<CoverLetterDataDto> => {
  const entry = await prisma.graduationEntry.findUnique({ 
    where: { id: entryId } 
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  return toCoverLetterDataDto(entry);
};

// POST /:id/cover-letter - Generate cover letter and update status
export const generateCoverLetter = async (entryId: string, notes: string): Promise<CoverLetterResponseDto> => {
  const entry = await prisma.graduationEntry.findUnique({ 
    where: { id: entryId } 
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  if (entry.status !== 'APPROVED') {
    throw new Error('Graduation entry must be APPROVED to generate cover letter');
  }

  const updatedEntry = await prisma.graduationEntry.update({
    where: { id: entryId },
    data: {
      notes,
      status: 'COMPLETED'
    }
  });

  return toCoverLetterResponseDto(updatedEntry, 'Cover letter generated and status updated to COMPLETED');
};

export const validateCsvImport = async (fileBuffer: Buffer): Promise<ImportValidationResultDto> => {
  const results: GraduationEntryDto[] = [];
  const errors: ImportValidationErrorDto[] = [];
  
  return new Promise((resolve) => {
    const readableStream = new Readable();
    readableStream.push(fileBuffer);
    readableStream.push(null);
    
    let rowIndex = 0;
    
    readableStream
      .pipe(csvParser())
      .on('data', (data) => {
        rowIndex++;
        const rowErrors: { field: string; message: string }[] = [];
        
        // Validate required fields
        if (!data.studentId) rowErrors.push({ field: 'studentId', message: 'Student ID is required' });
        if (!data.studentName) rowErrors.push({ field: 'studentName', message: 'Student name is required' });
        if (!data.studentLastName) rowErrors.push({ field: 'studentLastName', message: 'Student last name is required' });
        
        //TO-DO: might need edit
        const gpa = parseFloat(data.gpa);
        if (isNaN(gpa) || gpa < 0 || gpa > 4) {
          rowErrors.push({ field: 'gpa', message: 'GPA must be a number between 0 and 4' });
        }
        
        //TO-DO: might need edit
        const graduationDate = new Date(data.graduationDate);
        if (isNaN(graduationDate.getTime())) {
          rowErrors.push({ field: 'graduationDate', message: 'Invalid graduation date format' });
        }
        
        //TO-DO: might need edit
        const creditsEarned = parseInt(data.creditsEarned);
        if (isNaN(creditsEarned) || creditsEarned < 0) {
          rowErrors.push({ field: 'creditsEarned', message: 'Credits earned must be a positive number' });
        }
        
        if (rowErrors.length > 0) {
          errors.push({ row: rowIndex, errors: rowErrors });
        } else {
          results.push({
            studentId: data.studentId,
            studentName: data.studentName,
            studentLastName: data.studentLastName,
            gpa,
            graduationDate,
            department: data.department,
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
  fileBuffer: Buffer,
  listName: string,
  listDescription: string | undefined,
  userId: string
): Promise<{ id: string; isValid: boolean; validationResults?: ImportValidationResultDto }> => {
  // First validate the CSV
  const validationResults = await validateCsvImport(fileBuffer);
  
  if (!validationResults.isValid) {
    return { 
      id: '', 
      isValid: false,
      validationResults
    };
  }
  
  return prisma.$transaction(async (tx) => { //transactional
    const graduationList = await tx.graduationList.create({
      data: {
        name: listName,
        description: listDescription,
        createdBy: userId,
      },
    });
    
    // Create the graduation entries from the validated CSV data
    await tx.graduationEntry.createMany({
      data: validationResults.validEntries.map(entry => ({
        studentId: entry.studentId,
        studentName: entry.studentName,
        studentLastName: entry.studentLastName,
        gpa: entry.gpa,
        graduationDate: new Date(entry.graduationDate),
        department: entry.department,
        creditsEarned: entry.creditsEarned,
        notes: entry.notes,
        graduationListId: graduationList.id,
      })),
    });
    
    return { 
      id: graduationList.id, 
      isValid: true 
    };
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


//TO:DO - Will refactored and implemented later
// export const exportGraduationList = async (
//   options: ExportOptionsDto
// ): Promise<{ fileName: string; filePath: string }> => {
//   const { graduationListId, format, includeHeaders = true } = options;
  
//   // Get graduation list
//   const graduationList = await prisma.graduationList.findUnique({
//     where: { id: graduationListId },
//     include: { entries: true },
//   });
  
//   if (!graduationList) {
//     throw new Error('Graduation list not found');
//   }
  
//   const fileName = `graduation_list_${graduationList.id}_${new Date().toISOString().split('T')[0]}.${format}`;
//   const tempDir = path.join(__dirname, '../../temp');
  
//   if (!fs.existsSync(tempDir)) {
//     fs.mkdirSync(tempDir, { recursive: true });
//   }
  
//   const filePath = path.join(tempDir, fileName);
  
//   // Format graduation entries
//   const entries = graduationList.entries.map(entry => ({
//     studentId: entry.studentId,
//     studentName: entry.studentName,
//     studentLastName: entry.studentLastName,
//     gpa: entry.gpa,
//     graduationDate: entry.graduationDate.toISOString().split('T')[0],
//     department: entry.department,
//     creditsEarned: entry.creditsEarned,
//     status: entry.status,
//     notes: entry.notes || '',
//   }));
  
//   if (format === 'csv') {
//     // Write to CSV
//     const csvWriter = createObjectCsvWriter({
//       path: filePath,
//       header: [
//         { id: 'studentId', title: 'Student ID' },
//         { id: 'studentName', title: 'First Name' },
//         { id: 'studentLastName', title: 'Last Name' },
//         { id: 'gpa', title: 'GPA' },
//         { id: 'graduationDate', title: 'Graduation Date' },
//         { id: 'department', title: 'Department' },
//         { id: 'programType', title: 'Program Type' },
//         { id: 'creditsEarned', title: 'Credits Earned' },
//         { id: 'status', title: 'Status' },
//         { id: 'notes', title: 'Notes' },
//       ],
//     });
    
//     await csvWriter.writeRecords(entries);
//   } else if (format === 'excel') {
//     // Write to Excel
//     const workbook = new ExcelJS.Workbook();
//     const worksheet = workbook.addWorksheet('Graduation List');
    
//     // Add headers
//     if (includeHeaders) {
//       worksheet.addRow([
//         'Student ID',
//         'First Name',
//         'Last Name',
//         'GPA',
//         'Graduation Date',
//         'Department',
//         'Program Type',
//         'Credits Earned',
//         'Status',
//         'Notes',
//       ]);
//     }
    
//     entries.forEach(entry => {
//       worksheet.addRow([
//         entry.studentId,
//         entry.studentName,
//         entry.studentLastName,
//         entry.gpa,
//         entry.graduationDate,
//         entry.department,
//         entry.creditsEarned,
//         entry.status,
//         entry.notes,
//       ]);
//     });
    
//     await workbook.xlsx.writeFile(filePath);
//   } else {
//     throw new Error('Unsupported format');
//   }
  
//   return { fileName, filePath };
// };

export const getAllGraduationLists = async () => {
  const lists = await prisma.graduationList.findMany({
    include: {
      entries: {
        take: 0,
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
