/* eslint-disable @typescript-eslint/no-namespace */
import { Request, Response, NextFunction } from 'express';

const VALID_TOKEN = process.env.USER_TOKEN || 'demo-user-token-123456';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    console.log('No token provided');
    return res.status(401).json({ error: 'Token required' });
  }

  if (token !== VALID_TOKEN) {
    console.log('Invalid token:', token);
    return res.status(403).json({ error: 'Invalid token' });
  }

  req.userId = 'user-123'; // En producción esto vendría del token decodificado
  
  console.log('Token validated successfully for user:', req.userId);
  next();
};