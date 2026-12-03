// Routes de eventos: ler é livre; cadastrar, alterar e excluir exigem login.
import { Router } from 'express';
import { listar, buscarPorId, criar, atualizar, excluir, alterarStatus } from '../controllers/eventosController.js';
import { autenticar } from '../middlewares/autenticar.js';
import { comprar, restantes } from '../controllers/ingressosController.js';

const router = Router();

router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', autenticar, criar);
router.put('/:id', autenticar, atualizar);
router.delete('/:id', autenticar, excluir);
router.patch('/:id/status', autenticar, alterarStatus); // extensão opcional
router.post('/:id/ingressos', autenticar, comprar);
router.get('/:id/ingressos/restantes', restantes);

export default router;