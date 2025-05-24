import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service';
import { Role } from '@prisma/client';

export const swaggerAuth = async (req: Request, res: Response, next: NextFunction) => {
  const auth = req.headers.authorization;

  if (!auth || !auth.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="GMS API Documentation"');
    res.status(401).send('Authentication required');
    return;
  }

  try {
    const credentials = Buffer.from(auth.substring(6), 'base64').toString();
    const [email, password] = credentials.split(':');

    if (!email || !password) {
      res.setHeader('WWW-Authenticate', 'Basic realm="GMS API Documentation"');
      res.status(401).send('Invalid credentials format');
      return;
    }

    // Find user by email
    const user = await userService.findUserByEmail(email);
    if (!user) {
      res.setHeader('WWW-Authenticate', 'Basic realm="GMS API Documentation"');
      res.status(401).send('Invalid credentials');
      return;
    }

    // Check if user is ADMIN
    if (user.role !== Role.ADMIN) {
      res.setHeader('WWW-Authenticate', 'Basic realm="GMS API Documentation"');
      res.status(403).send('Access denied. Admin privileges required.');
      return;
    }

    // Validate password
    const isPasswordValid = await userService.validatePassword(user, password);
    if (!isPasswordValid) {
      res.setHeader('WWW-Authenticate', 'Basic realm="GMS API Documentation"');
      res.status(401).send('Invalid credentials');
      return;
    }

    next();
  } catch (error) {
    console.error('Swagger auth error:', error);
    res.setHeader('WWW-Authenticate', 'Basic realm="GMS API Documentation"');
    res.status(401).send('Authentication failed');
  }
};
