// Routes de categorias: listar é livre; cadastrar exige admin.
import { Router } from 'express';
import { listar, criar } from '../controllers/categoriasController.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soAdmin } from '../middlewares/soAdmin.js';

const router = Router();

router.get('/', listar);
router.post('/', autenticar, soAdmin, criar);

export default router;