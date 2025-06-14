import { PrismaClient, GraduationStatus, ApplicationStatus } from '@prisma/client';
import csvParser from 'csv-parser';
import { Readable } from 'stream';
import { createObjectCsvWriter } from 'csv-writer';
import { fetchCurriculumData } from '../services/pythonIntegration.service';
import { GraduationRankingDto } from '../dtos/graduation.dto';

import {
  ExportOptionsDto,
  GraduationEntryDto,
  ImportValidationErrorDto,
  ImportValidationResultDto,
  UpdateGraduationEntryDto,
  ValidationErrorDto,
  UpdateValidationResultDto,
  CoverLetterDataDto,
  CoverLetterResponseDto,
  ApprovedApplicationsListDto,
  MapToGraduationEntryResponseDto
} from '../dtos/graduation.dto';
import { 
  toGraduationListDto, 
  toGraduationEntryDto, 
  toCoverLetterDataDto, 
  toCoverLetterResponseDto,
  toApprovedApplicationDto
} from '../mappers/graduation.mapper';
import path from "path";
import * as fs from "fs";

const prisma = new PrismaClient();


export const fetchCurriculumDataService = async (pdfBuffer: Buffer): Promise<{ curriculumCourses: string[] }> => {
  return await fetchCurriculumData(pdfBuffer);
};

// GET /:id/cover-letter - Get cover letter data for auto-fill
export const getCoverLetterAutoFill = async (entryId: string): Promise<CoverLetterDataDto> => {
  const entry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  return toCoverLetterDataDto(entry);
};

// POST /:id/cover-letter - Generate cover letter and update status
export const generateCoverLetter = async (entryId: string, notes: string): Promise<CoverLetterResponseDto> => {
  const entry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  if (entry.status !== 'APPROVED') {
    throw new Error('Graduation entry must be APPROVED to generate cover letter');
  }

  // Check if cover letter is already fully signed
  if (entry.coverLetter?.isFullySigned) {
    throw new Error('Cover letter has already been fully signed');
  }

  // Update graduation entry notes and status
  const updatedEntry = await prisma.graduationEntry.update({
    where: { id: entryId },
    data: {
      notes,
      status: 'COMPLETED',
    },
    include: { coverLetter: true }
  });

  // Create or update cover letter record
  const coverLetterData = {
    stage: 'PENDING_DEPARTMENT_CHAIR' as const,
    departmentChairSigned: false,
    departmentChairSignedBy: null,
    departmentChairSignedAt: null,
    facultySecretary: false,
    facultySecretarySignedBy: null,
    facultySecretarySignedAt: null,
    studentAffairsSigned: false,
    studentAffairsSignedBy: null,
    studentAffairsSignedAt: null,
    isFullySigned: false,
    completedAt: null,
  };

  let coverLetter;
  if (entry.coverLetter) {
    // Update existing cover letter
    coverLetter = await prisma.coverLetter.update({
      where: { id: entry.coverLetter.id },
      data: coverLetterData
    });
  } else {
    // Create new cover letter
    coverLetter = await prisma.coverLetter.create({
      data: {
        ...coverLetterData,
        graduationEntryId: entryId,
      }
    });
  }

  // Get the updated entry with cover letter
  const finalEntry = await prisma.graduationEntry.findUnique({
    where: { id: entryId },
    include: { coverLetter: true }
  });

  return toCoverLetterResponseDto(finalEntry!, 'Cover letter generated and sent to Department Chair for signing');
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
        status: 'UNDER_REVIEW', // Set status to UNDER_REVIEW by default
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


export const exportGraduationList = async (
  options: ExportOptionsDto
): Promise<{ fileName: string; filePath: string }> => {
  const { graduationListId, includeHeaders = true } = options;
  
  // Get graduation list
  const graduationList = await prisma.graduationList.findUnique({
    where: { id: graduationListId },
    include: { entries: true },
  });
  
  if (!graduationList) {
    throw new Error('Graduation list not found');
  }
  
  const fileName = `graduation_list_${graduationList.id}_${new Date().toISOString().split('T')[0]}.csv`;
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
    creditsEarned: entry.creditsEarned,
    status: entry.status,
    notes: entry.notes || '',
  }));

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
      { id: 'creditsEarned', title: 'Credits Earned' },
      { id: 'status', title: 'Status' },
      { id: 'notes', title: 'Notes' },
    ],
  });

  await csvWriter.writeRecords(entries);
  
  return { fileName, filePath };
};

// Might be unnecessary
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

export const updateGraduationEntry = async (
  id: string,
  entryData: UpdateGraduationEntryDto
): Promise<{ isValid: boolean; errors?: ValidationErrorDto[]; updatedEntry?: GraduationEntryDto }> => {
  // Validate the entry data
  const validationResult = validateGraduationEntryUpdate(entryData);

  if (!validationResult.isValid) {
    return {
      isValid: false,
      errors: validationResult.errors
    };
  }

  // Find the entry first to ensure it exists
  const existingEntry = await prisma.graduationEntry.findUnique({
    where: { id }
  });

  if (!existingEntry) {
    return {
      isValid: false,
      errors: [{ field: 'id', message: 'Graduation entry not found' }]
    };
  }

  // Restrict status updates to only toggle between UNDER_REVIEW and PENDING_ISSUES
  if (entryData.status &&
      entryData.status !== 'UNDER_REVIEW' &&
      entryData.status !== 'PENDING_ISSUES') {
    return {
      isValid: false,
      errors: [{ field: 'status', message: 'Status can only be updated to UNDER_REVIEW or PENDING_ISSUES' }]
    };
  }

  // Update the entry
  const updatedEntry = await prisma.graduationEntry.update({
    where: { id },
    data: {
      studentId: entryData.studentId,
      studentName: entryData.studentName,
      studentLastName: entryData.studentLastName,
      gpa: entryData.gpa,
      graduationDate: entryData.graduationDate ? new Date(entryData.graduationDate) : undefined,
      department: entryData.department,
      creditsEarned: entryData.creditsEarned,
      status: entryData.status,
      notes: entryData.notes,
    }
  });

  return {
    isValid: true,
    updatedEntry: toGraduationEntryDto(updatedEntry)
  };
};

export const validateGraduationEntryUpdate = (
  entryData: UpdateGraduationEntryDto
): UpdateValidationResultDto => {
  const errors: ValidationErrorDto[] = [];

  // GPA validation - must be above 2.5
  if (entryData.gpa !== undefined) {
    if (isNaN(entryData.gpa) || entryData.gpa < 2.5 || entryData.gpa > 4) {
      errors.push({
        field: 'gpa',
        message: 'GPA must be a number between 2.5 and 4'
      });
    }
  }

  // Graduation date validation - must be between June 2025 and September 2025
  if (entryData.graduationDate) {
    const graduationDate = new Date(entryData.graduationDate);

    if (isNaN(graduationDate.getTime())) {
      errors.push({
        field: 'graduationDate',
        message: 'Invalid graduation date format'
      });
    } else {
      const minDate = new Date('2025-06-01');
      const maxDate = new Date('2025-09-30');

      if (graduationDate < minDate || graduationDate > maxDate) {
        errors.push({
          field: 'graduationDate',
          message: 'Graduation date must be between June 2025 and September 2025'
        });
      }
    }
  }

  // Credits earned validation - must be at least 140
  if (entryData.creditsEarned !== undefined) {
    if (isNaN(entryData.creditsEarned) || entryData.creditsEarned < 140) {
      errors.push({
        field: 'creditsEarned',
        message: 'Credits earned must be at least 140'
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const deleteGraduationEntry = async (
  entryId: string
): Promise<boolean> => {
  try {
    // Check if entry exists
    const entry = await prisma.graduationEntry.findUnique({
      where: { id: entryId }
    });

    if (!entry) {
      return false;
    }

    // Delete the entry
    await prisma.graduationEntry.delete({
      where: { id: entryId }
    });

    return true;
  } catch (error) {
    console.error('Error deleting graduation entry:', error);
    return false;
  }
};

export const validateAllGraduationEntries = async (
  listId: string
): Promise<{ isValid: boolean; invalidEntries: { id: string; studentName: string; studentLastName: string; studentId: string; errors: ValidationErrorDto[] }[] }> => {
  // Get all entries in the list
  const entries = await prisma.graduationEntry.findMany({
    where: { graduationListId: listId }
  });

  if (entries.length === 0) {
    return { isValid: true, invalidEntries: [] };
  }

  // Validate each entry
  const invalidEntries = entries.map(entry => {
    const validationResult = validateGraduationEntryUpdate({
      gpa: entry.gpa,
      graduationDate: entry.graduationDate,
      creditsEarned: entry.creditsEarned
    });

    return {
      id: entry.id,
      studentId: entry.studentId,
      studentName: entry.studentName,
      studentLastName: entry.studentLastName,
      isValid: validationResult.isValid,
      errors: validationResult.errors
    };
  }).filter(result => !result.isValid);

  return {
    isValid: invalidEntries.length === 0,
    invalidEntries
  };
};

// Rename and refactor function to only allow approval if all entries are valid
export const approveGraduationList = async (
  listId: string
): Promise<{
  success: boolean;
  message?: string;
  invalidEntries?: {
    id: string;
    studentId: string;
    studentName: string;
    studentLastName: string;
    errors: ValidationErrorDto[]
  }[]
}> => {
  // Check if the list exists
  const list = await prisma.graduationList.findUnique({
    where: { id: listId },
    include: { entries: true },
  });

  if (!list) {
    return { success: false, message: 'Graduation list not found' };
  }

  // Validate all entries to ensure they can be approved
  const validationResult = await validateAllGraduationEntries(listId);

  if (!validationResult.isValid) {
    return {
      success: false,
      message: 'Cannot approve list: Some entries have validation errors',
      invalidEntries: validationResult.invalidEntries
    };
  }

  // Update all entries in the list to APPROVED status
  await prisma.graduationEntry.updateMany({
    where: { graduationListId: listId },
    data: { status: 'APPROVED' }
  });

  return { success: true };
};

export const getRankedGraduationEntriesByDepartment = async (departmentId: string): Promise<GraduationRankingDto[]> => {
  const relationships = await prisma.relationship.findMany({
    where: {
      typeId: 1, 
      rightId: departmentId,
    },
    select: {
      leftId: true, 
    },
  });

  if (relationships.length === 0) {
    return []; 
  }

  const graduationEntryIds = relationships.map(rel => rel.leftId);

  const entries = await prisma.graduationEntry.findMany({
    where: {
      id: { in: graduationEntryIds }, 
    },
    include: {
      coverLetter: true,
    },
    orderBy: {
      gpa: 'desc',
    },
  });

  return entries.map((entry, index) => {
    const graduationEntryDto = toGraduationEntryDto(entry);
    
    return {
      ...graduationEntryDto,
      rank: index + 1,
      departmentId: departmentId,
    };
  });
};

export const getApprovedApplications = async (): Promise<ApprovedApplicationsListDto> => {
  const applications = await prisma.graduationApplication.findMany({
    where: {
      status: ApplicationStatus.APPROVED_BY_ADVISOR
    },
    orderBy: {
      submissionDate: 'asc'
    }
  });

  return {
    applications: applications.map(toApprovedApplicationDto),
    total: applications.length
  };
};

export const mapApplicationToGraduationEntry = async (
  applicationId: string,
  graduationListId: string
): Promise<MapToGraduationEntryResponseDto> => {
  // Verify graduation list exists
  const graduationList = await prisma.graduationList.findUnique({
    where: { id: graduationListId }
  });

  if (!graduationList) {
    throw new Error('Graduation list not found');
  }

  // Get application with the provided ID
  const application = await prisma.graduationApplication.findUnique({
    where: {
      id: applicationId,
      status: ApplicationStatus.APPROVED_BY_ADVISOR
    }
  });

  if (!application) {
    throw new Error('Approved application not found with the provided ID');
  }

  // Check if application is already mapped to any graduation list
  const existingEntry = await prisma.graduationEntry.findFirst({
    where: {
      studentId: application.studentId
    }
  });

  if (existingEntry) {
    throw new Error(`Student ${application.studentId} is already in a graduation list`);
  }

  // Validate totalCredits exists
  if (!application.totalCredits || application.totalCredits <= 0) {
    throw new Error(`Application ${applicationId} has invalid or missing total credits`);
  }
  
  const dept: string | null = application.departmentName;

  if (dept === null) {
    throw new Error("Department cannot be null");
  }

  // Create graduation entry
  const graduationEntry = await prisma.graduationEntry.create({
    data: {
      studentId: application.studentId,
      studentName: application.studentName,
      studentLastName: application.studentLastName,
      gpa: application.gpaOverall,
      graduationDate: new Date(new Date().getFullYear(), 5, 15), // June 15th of current year
      department: dept,
      creditsEarned: application.totalCredits,
      status: 'UNDER_REVIEW',
      graduationListId: graduationListId,
      notes: `Mapped from graduation application ${application.id}`
    }
  });

  // Update application status to APPROVED so it won't appear in approved-applications list
  await prisma.graduationApplication.update({
    where: {
      id: applicationId
    },
    data: {
      status: ApplicationStatus.APPROVED
    }
  });

  return {
    message: 'Application successfully mapped to graduation entry',
    graduationListId: graduationListId,
    entryId: graduationEntry.id
  };
};