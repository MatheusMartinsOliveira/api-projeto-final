import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { lerId } from '../validacao/eventoValidacao.js';

const LIMITE_POR_PESSOA = 10;

// POST /api/eventos/:id/ingressos (login)
export async function comprar(req, res) {
  const eventoId = lerId(req.params.id);
  const evento = await prisma.evento.findUnique({ where: { id: eventoId } });
  if (!evento) throw new ErroApi(404, 'Evento não encontrado');
  if (evento.dataHora && evento.dataHora < new Date()) {
    throw new ErroApi(409, 'Evento encerrado');
  }

  // limite por pessoa
  const jaComprados = await prisma.ingresso.count({
    where: { eventoId, usuarioId: req.usuario.id },
  });
  if (jaComprados >= LIMITE_POR_PESSOA) {
    throw new ErroApi(409, `Limite de ${LIMITE_POR_PESSOA} ingressos por pessoa neste evento`);
  }

  if (evento.capacidade !== null) {
    const vendidos = await prisma.ingresso.count({ where: { eventoId } });
    if (vendidos >= evento.capacidade) throw new ErroApi(409, 'Ingressos esgotados');
  }
  const ingresso = await prisma.ingresso.create({
    data: { eventoId, usuarioId: req.usuario.id, preco: evento.preco },
  });
  res.status(201).json(ingresso);
}

// GET /api/eventos/:id/ingressos/restantes (público)
export async function restantes(req, res) {
  const eventoId = lerId(req.params.id);
  const evento = await prisma.evento.findUnique({ where: { id: eventoId } });
  if (!evento) throw new ErroApi(404, 'Evento não encontrado');
  const vendidos = await prisma.ingresso.count({ where: { eventoId } });
  res.json({
    vendidos,
    capacidade: evento.capacidade,
    restantes: evento.capacidade === null ? null : Math.max(evento.capacidade - vendidos, 0),
  });
}

// GET /api/ingressos/meus (login)
export async function meus(req, res) {
  const ingressos = await prisma.ingresso.findMany({
    where: { usuarioId: req.usuario.id },
    include: { evento: { include: { categoria: true } } },
    orderBy: { id: 'desc' },
  });
  res.json(ingressos);
}