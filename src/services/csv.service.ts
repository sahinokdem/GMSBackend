import csvParser from 'csv-parser';
import { Readable } from 'stream';
import { Role } from '@prisma/client';

export interface AllowedUserCsvRow {
  email: string;
  role: Role;
  studentId?: string;
  advisorEmail?: string;
}

export const parseCsvBuffer = (buffer: Buffer): Promise<AllowedUserCsvRow[]> => {
  return new Promise((resolve, reject) => {
    const results: AllowedUserCsvRow[] = [];
    const stream = Readable.from(buffer);

    stream
      .pipe(csvParser())
      .on('data', (data) => {
        if (!data.email || !data.role) {
          reject(new Error('CSV must contain email and role columns'));
          return;
        }

        // Validate role
        if (!Object.values(Role).includes(data.role as Role)) {
          reject(new Error(`Invalid role: ${data.role}. Must be one of: ${Object.values(Role).join(', ')}`));
          return;
        }

        // If role is STUDENT, studentId and advisorEmail are required
        if (data.role === 'STUDENT') {
          if (!data.studentId) {
            reject(new Error(`Student ID is required for STUDENT role at email: ${data.email}`));
            return;
          }
          if (!data.advisorEmail) {
            reject(new Error(`Advisor email is required for STUDENT role at email: ${data.email}`));
            return;
          }
        }

        results.push({
          email: data.email,
          role: data.role,
          studentId: data.studentId || undefined,
          advisorEmail: data.advisorEmail || undefined,
        });
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};
