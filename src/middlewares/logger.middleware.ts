import { Request, Response, NextFunction } from 'express';

export const requestLogger = (req: Request, _res: Response, next: NextFunction): void => {
  console.log(`[AUDIT CONTROL LABS] [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
};
