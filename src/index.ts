import dotenv from 'dotenv';
import app from './app';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();
const port = process.env.PORT || 5000;

async function bootstrap() {
  try {
    // Connect to the database
    await prisma.$connect();
    console.log('Connected to the database');
    
    // Start the server
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Error starting the server:', error);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

bootstrap();