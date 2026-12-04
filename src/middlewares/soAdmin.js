import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';

export async function soAdmin(req, res, next) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: req.usuario.id },
    select: { cargo: true },
  });
  if (!usuario) throw new ErroApi(401, 'Token ausente ou inválido');
  if (usuario.cargo !== 'admin') {
    throw new ErroApi(403, 'Acesso restrito a administradores');
  }
  next();
}