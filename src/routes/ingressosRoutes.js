import { Router } from 'express';
import { meus } from '../controllers/ingressosController.js';
import { autenticar } from '../middlewares/autenticar.js';

const router = Router();
router.get('/meus', autenticar, meus);

export default router;