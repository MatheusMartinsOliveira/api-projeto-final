// Routes de usuários: tudo aqui exige login E cargo admin.
import { Router } from 'express';
import { listar, alterarCargo, excluir } from '../controllers/usuariosController.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soAdmin } from '../middlewares/soAdmin.js';

const router = Router();

router.use(autenticar, soAdmin);
router.get('/', listar);
router.patch('/:id/cargo', alterarCargo);
router.delete('/:id', excluir);

export default router;