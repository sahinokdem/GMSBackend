import { spawn } from 'child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const fetchStudentData = async (pdfBuffer: Buffer): Promise<{ gpaOverall: number; totalCredits: number; missingCourses: string[] }> => {
  return new Promise(async (resolve, reject) => {
    try {
      // Fetch all curriculum courses from database
      const curriculumCourses = await prisma.cengCurriculum.findMany({
        select: {
          CourseName: true
        }
      });

      // Extract course names into array
      const courseNamesArray = curriculumCourses.map(course => course.CourseName);

      if (courseNamesArray.length === 0) {
        reject(new Error('No curriculum courses found in database. Please upload curriculum first.'));
        return;
      }

      const pythonProcess = spawn('python3', ['./scripts/student_data.py']);

      let stdout = '';
      let stderr = '';
      let hasEnded = false;

      pythonProcess.stdout.on('data', (chunk) => {
        stdout += chunk.toString();
      });

      pythonProcess.stderr.on('data', (error) => {
        stderr += error.toString();
      });

      pythonProcess.on('error', (error) => {
        if (!hasEnded) {
          hasEnded = true;
          reject(new Error(`Failed to start Python process: ${error.message}`));
        }
      });

      pythonProcess.on('close', (code) => {
        if (hasEnded) return;
        hasEnded = true;

        if (code === 0) {
          try {
            if (!stdout.trim()) {
              reject(new Error('No output received from Python script'));
              return;
            }

            const result = JSON.parse(stdout);
            resolve(result);
          } catch (error) {
            reject(new Error(`Failed to parse Python script output: ${error instanceof Error ? error.message : 'Unknown error'}`));
          }
        } else {
          reject(new Error(`Python script exited with code ${code}: ${stderr}`));
        }
      });

      // Handle stdin errors
      pythonProcess.stdin.on('error', (error) => {
        if (!hasEnded) {
          hasEnded = true;
          reject(new Error(`Stdin error: ${error.message}`));
        }
      });

      // Prepare data to send to Python script
      const dataToSend = {
        pdfBuffer: pdfBuffer.toString('base64'), // Convert buffer to base64 for JSON
        curriculumCourses: courseNamesArray
      };

      // Send data as JSON to Python script
      try {
        pythonProcess.stdin.write(JSON.stringify(dataToSend), (error) => {
          if (error && !hasEnded) {
            hasEnded = true;
            reject(new Error(`Failed to write to Python process: ${error.message}`));
          } else {
            pythonProcess.stdin.end();
          }
        });
      } catch (error) {
        if (!hasEnded) {
          hasEnded = true;
          reject(new Error(`Failed to write to stdin: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      }

      // Add timeout to prevent hanging
      const timeout = setTimeout(() => {
        if (!hasEnded) {
          hasEnded = true;
          pythonProcess.kill('SIGTERM');
          reject(new Error('Python process timeout'));
        }
      }, 30000); // 30 second timeout

      pythonProcess.on('close', () => {
        clearTimeout(timeout);
      });

    } catch (error) {
      reject(new Error(`Database error: ${error instanceof Error ? error.message : 'Unknown error'}`));
    }
  });
};

export const fetchCurriculumData = async (pdfBuffer: Buffer): Promise<{ curriculumCourses: string[] }> => {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', ['scripts/curriculum_data.py']);

    let stdout = '';
    let stderr = '';
    let hasEnded = false;

    // Handle stdout data
    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    // Handle stderr data
    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    // Handle process errors
    pythonProcess.on('error', (error) => {
      if (!hasEnded) {
        hasEnded = true;
        reject(new Error(`Failed to start Python process: ${error.message}`));
      }
    });

    // Handle process close
    pythonProcess.on('close', async (code) => {
      if (hasEnded) return;
      hasEnded = true;

      if (code !== 0) {
        reject(new Error(`Python script exited with code ${code}: ${stderr}`));
        return;
      }

      try {
        if (!stdout.trim()) {
          reject(new Error('No output received from Python script'));
          return;
        }

        const result = JSON.parse(stdout);
        
        if (!result || !Array.isArray(result)) {
          reject(new Error('Invalid response format from Python script'));
          return;
        }

        // Save courses to the database
        if (result.length > 0) {
          await prisma.cengCurriculum.createMany({
            data: result.map((courseName: string) => ({ CourseName: courseName })),
            skipDuplicates: true,
          });
        }

        resolve({ curriculumCourses: result });
      } catch (err) {
        reject(new Error(`Failed to parse Python output: ${err instanceof Error ? err.message : 'Unknown error'}`));
      }
    });

    // Handle stdin errors
    pythonProcess.stdin.on('error', (error) => {
      if (!hasEnded) {
        hasEnded = true;
        reject(new Error(`Stdin error: ${error.message}`));
      }
    });

    // Write PDF buffer to stdin with error handling
    try {
      pythonProcess.stdin.write(pdfBuffer, (error) => {
        if (error && !hasEnded) {
          hasEnded = true;
          reject(new Error(`Failed to write to Python process: ${error.message}`));
        } else {
          pythonProcess.stdin.end();
        }
      });
    } catch (error) {
      if (!hasEnded) {
        hasEnded = true;
        reject(new Error(`Failed to write to stdin: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    }

    // Add timeout to prevent hanging
    const timeout = setTimeout(() => {
      if (!hasEnded) {
        hasEnded = true;
        pythonProcess.kill('SIGTERM');
        reject(new Error('Python process timeout'));
      }
    }, 30000); // 30 second timeout

    pythonProcess.on('close', () => {
      clearTimeout(timeout);
    });
  });
};



