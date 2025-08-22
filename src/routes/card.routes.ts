import { Router } from 'express';
import * as cardController from '../controllers/card.controller';
import { validateIssueCard, validateUpdateCardStatus } from '../middleware/validation.middleware';

const router = Router();

// Rutas para tarjetas
router.get('/', cardController.getAllCards);
router.get('/customer/:customerId', cardController.getCardsByCustomer);
router.get('/:id', cardController.getCardById);
router.post('/issue', validateIssueCard, cardController.issueCard);
router.put('/:id/status', validateUpdateCardStatus, cardController.updateCardStatus);
router.put('/:id/block', cardController.blockCard);
router.put('/:id/activate', cardController.activateCard);

export default router;
