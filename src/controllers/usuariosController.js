// Controller de usuários (só admin): listar contas, mudar cargo e excluir.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { lerId } from '../validacao/eventoValidacao.js';

const CARGOS_VALIDOS = ['cliente', 'admin'];
const publico = { id: true, nome: true, email: true, cargo: true, criadoEm: true };

// GET /api/usuarios
export async function listar(req, res) {
  const usuarios = await prisma.usuario.findMany({
    select: { ...publico, _count: { select: { ingressos: true } } },
    orderBy: { id: 'asc' },
  });
  res.json(
    usuarios.map(({ _count, ...u }) => ({
      ...u,
      totalIngressos: _count.ingressos,
      voce: u.id === req.usuario.id,
    })),
  );
}

// PATCH /api/usuarios/:id/cargo
export async function alterarCargo(req, res) {
  const id = lerId(req.params.id);
  const { cargo } = req.body ?? {};
  if (!CARGOS_VALIDOS.includes(cargo)) {
    throw new ErroApi(400, 'Dados inválidos', [`cargo precisa ser: ${CARGOS_VALIDOS.join(', ')}`]);
  }
  // o admin não mexe no próprio cargo: assim o site nunca fica sem admin
  if (id === req.usuario.id) {
    throw new ErroApi(403, 'Você não pode alterar o seu próprio cargo');
  }
  const existe = await prisma.usuario.findUnique({ where: { id } });
  if (!existe) throw new ErroApi(404, 'Usuário não encontrado');
  const atualizado = await prisma.usuario.update({
    where: { id },
    data: { cargo },
    select: publico,
  });
  res.json(atualizado);
}

// DELETE /api/usuarios/:id
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  if (id === req.usuario.id) {
    throw new ErroApi(403, 'Você não pode excluir a sua própria conta');
  }
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    include: { _count: { select: { ingressos: true } } },
  });
  if (!usuario) throw new ErroApi(404, 'Usuário não encontrado');
  if (usuario._count.ingressos > 0) {
    throw new ErroApi(409, 'Esta conta tem ingressos e não pode ser excluída');
  }
  await prisma.usuario.delete({ where: { id } });
  res.status(204).send();
}