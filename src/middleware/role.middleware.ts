import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';

declare module 'express' {
  interface Request {
    user?: {
      role: Role;
      studentId: string;
    };
  }
}

export const roleMiddleware = (allowedRoles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userRole = req.user?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      res.status(403).json({ message: 'Access forbidden' });
      return;
    }
    next();
  };
};
