import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import cardRoutes from './routes/card.routes';
import logger from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();

// Middleware básico
app.use(helmet());
app.use(cors());
app.use(express.json());

// Middleware de logging
app.use((req, res, next) => {
  const start = Date.now();
  logger.info(`Request started: ${req.method} ${req.url}`);
  
  // Capturar el final de la solicitud
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`Request completed: ${req.method} ${req.url} - Status: ${res.statusCode} - Duration: ${duration}ms`);
  });
  
  next();
});

// Rutas
app.use('/api', cardRoutes);

// Endpoint de salud
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'UP',
    service: 'card-service',
    version: process.env.npm_package_version || '1.0.0',
    timestamp: new Date().toISOString() 
  });
});

// Manejadores de errores
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
