import { spawn } from 'child_process';

export const fetchStudentData = async (studentId: string, pdfBuffer: Buffer): Promise<{ gpaOverall: number; totalCredits: number; missingCourses: string[] }> => {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', ['./scripts/student_data.py', studentId]);

    let data = '';
    pythonProcess.stdout.on('data', (chunk) => {
      data += chunk.toString();
    });

    pythonProcess.stderr.on('data', (error) => {
      reject(new Error(error.toString()));
    });

    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (error) {
          reject(new Error('Failed to parse Python script output.'));
        }
      } else {
        reject(new Error(`Python script exited with code ${code}`));
      }
    });
    // PDF buffer'ı stdin'e gönder
    pythonProcess.stdin.write(pdfBuffer);
    pythonProcess.stdin.end();
  });
};
