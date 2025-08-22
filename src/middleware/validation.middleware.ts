import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

// Esquema de validación para crear/emitir tarjeta
export const issueCardSchema = z.object({
  customerId: z.number().int().positive('El ID del cliente debe ser un número positivo'),
  cardType: z.enum(['CREDIT', 'DEBIT', 'PREPAID']),
  cardHolderName: z.string().min(1, 'El nombre del titular es requerido').max(100, 'El nombre no puede exceder 100 caracteres')
});

// Esquema de validación para actualizar estado de tarjeta
export const updateCardStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACTIVE', 'BLOCKED', 'EXPIRED'])
});

// Middleware para validar emisión de tarjeta
export const validateIssueCard = (req: Request, res: Response, next: NextFunction) => {
  try {
    issueCardSchema.parse(req.body);
    next();
  } catch (err: unknown) {
    if (err instanceof ZodError) {
      const formatted = err.flatten();
      const details = Object.entries(formatted.fieldErrors).flatMap(([field, messages]) =>
        Array.isArray(messages)
          ? messages.map(message => ({ field, message }))
          : []
      );

      return res.status(400).json({
        error: 'Validation Error',
        details
      });
    }
    next(err);
  }
};

// Middleware para validar actualización de estado de tarjeta
export const validateUpdateCardStatus = (req: Request, res: Response, next: NextFunction) => {
  try {
    updateCardStatusSchema.parse(req.body);
    next();
  } catch (err: unknown) {
    if (err instanceof ZodError) {
      const formatted = err.flatten();
      const details = Object.entries(formatted.fieldErrors).flatMap(([field, messages]) =>
        Array.isArray(messages)
          ? messages.map(message => ({ field, message }))
          : []
      );

      return res.status(400).json({
        error: 'Validation Error',
        details
      });
    }
    next(err);
  }
};
