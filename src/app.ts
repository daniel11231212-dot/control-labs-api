import express from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import healthRoutes from './routes/health.routes';
import { requestLogger } from './middlewares/logger.middleware';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';
import { notFoundHandler } from './middlewares/notFound.middleware';

const app = express();
app.use(cors());
app.use(requestLogger);
app.use(express.json());
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1', apiRoutes);
app.use('/api/health', healthRoutes);
app.use('/api', apiRoutes);
app.use(notFoundHandler);
app.use(globalErrorHandler);
export default app;
