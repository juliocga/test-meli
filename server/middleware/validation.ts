import { Request, Response, NextFunction } from 'express';

export const validateToken = (req: Request, res: Response, next: NextFunction) => {
  const { token } = req.params;
  if (!token || token.length < 5) {
    return res.status(400).json({ error: 'Invalid token' });
  }
  next();
};