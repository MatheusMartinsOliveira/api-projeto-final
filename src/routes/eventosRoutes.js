// Routes de eventos: ler é livre; comprar exige login; cadastrar, alterar e excluir exigem admin.
import { Router } from 'express';
import { listar, buscarPorId, criar, atualizar, excluir, alterarStatus } from '../controllers/eventosController.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soAdmin } from '../middlewares/soAdmin.js';
import { comprar, restantes } from '../controllers/ingressosController.js';

const router = Router();

router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', autenticar, soAdmin, criar);
router.put('/:id', autenticar, soAdmin, atualizar);
router.delete('/:id', autenticar, soAdmin, excluir);
router.patch('/:id/status', autenticar, soAdmin, alterarStatus); // extensão opcional
router.post('/:id/ingressos', autenticar, comprar);
router.get('/:id/ingressos/restantes', restantes);

export default router;