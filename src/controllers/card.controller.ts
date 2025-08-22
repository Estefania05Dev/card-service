import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';
import customerService from '../services/customer.service';

const prisma = new PrismaClient();

// Type for card without CVV
type CardWithoutCVV = Omit<NonNullable<Awaited<ReturnType<typeof prisma.card.findUnique>>>, 'cvv'>;

// Helper function to remove CVV from card object
const removeCardCVV = (card: any): CardWithoutCVV => {
  const { cvv, ...rest } = card;
  return rest;
};

// Obtener todas las tarjetas
export const getAllCards = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cards = await prisma.card.findMany();

    // Quitar CVV
    const cardsWithoutCVV = cards.map(removeCardCVV);

    res.json(cardsWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Obtener tarjetas por cliente
export const getCardsByCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customerId } = req.params;

    const customerExists = await customerService.customerExists(Number(customerId));
    if (!customerExists) return res.status(404).json({ error: 'Cliente no encontrado' });

    const cards = await prisma.card.findMany({
      where: { customerId: Number(customerId) }
    });

    const cardsWithoutCVV = cards.map(removeCardCVV);
    res.json(cardsWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Obtener tarjeta por ID
export const getCardById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const card = await prisma.card.findUnique({
      where: { id: Number(id) }
    });

    if (!card) return res.status(404).json({ error: 'Tarjeta no encontrada' });

    const cardWithoutCVV = removeCardCVV(card);
    res.json(cardWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Emitir nueva tarjeta
export const issueCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customerId, cardType, cardHolderName } = req.body;

    const customer = await customerService.getCustomer(Number(customerId));
    if (!customer) return res.status(404).json({ error: 'Cliente no encontrado' });

    const cardNumber = generateCardNumber(cardType);
    const cvv = generateCVV();

    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 3);

    const newCard = await prisma.card.create({
      data: {
        customerId: Number(customerId),
        cardNumber,
        cardType,
        status: 'PENDING',
        expiryDate,
        cvv,
        cardHolderName: cardHolderName || customer.name
      }
    });

    const cardWithoutCVV = removeCardCVV(newCard);
    logger.info(`Tarjeta emitida: ${newCard.id} para cliente ${customerId}`);
    res.status(201).json(cardWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Actualizar estado de tarjeta
export const updateCardStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const card = await prisma.card.findUnique({ where: { id: Number(id) } });
    if (!card) return res.status(404).json({ error: 'Tarjeta no encontrada' });

    const updatedCard = await prisma.card.update({
      where: { id: Number(id) },
      data: { status }
    });

    const cardWithoutCVV = removeCardCVV(updatedCard);
    logger.info(`Estado de tarjeta ${id} actualizado a: ${status}`);
    res.json(cardWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Bloquear tarjeta
export const blockCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const card = await prisma.card.findUnique({ where: { id: Number(id) } });
    if (!card) return res.status(404).json({ error: 'Tarjeta no encontrada' });

    const updatedCard = await prisma.card.update({
      where: { id: Number(id) },
      data: { status: 'BLOCKED' }
    });

    const cardWithoutCVV = removeCardCVV(updatedCard);
    logger.info(`Tarjeta ${id} bloqueada`);
    res.json(cardWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Activar tarjeta
export const activateCard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const card = await prisma.card.findUnique({ where: { id: Number(id) } });
    if (!card) return res.status(404).json({ error: 'Tarjeta no encontrada' });
    if (card.status === 'EXPIRED') return res.status(400).json({ error: 'No se puede activar una tarjeta expirada' });

    const updatedCard = await prisma.card.update({
      where: { id: Number(id) },
      data: { status: 'ACTIVE' }
    });

    const cardWithoutCVV = removeCardCVV(updatedCard);
    logger.info(`Tarjeta ${id} activada`);
    res.json(cardWithoutCVV);
  } catch (error) {
    next(error);
  }
};

// Funciones auxiliares
function generateCardNumber(cardType: string): string {
  let prefix = '4';
  if (cardType === 'CREDIT') prefix = '4';
  else if (cardType === 'DEBIT') prefix = '5';
  else if (cardType === 'PREPAID') prefix = '6';

  const randomPart = Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join('');
  return `${prefix}${randomPart}`;
}

function generateCVV(): string {
  return Math.floor(Math.random() * 900 + 100).toString();
}