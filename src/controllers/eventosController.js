// Controller: as regras de cada operação de eventos. Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';

// GET /api/eventos
export async function listar(req, res) {
  const eventos = await prisma.evento.findMany({ orderBy: { id: 'asc' } });
  res.json(eventos);
}

// GET /api/eventos/:id
export async function buscarPorId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: 'O id precisa ser um número' });
  }
  const evento = await prisma.evento.findUnique({ where: { id } });
  if (!evento) {
    return res.status(404).json({ erro: 'Evento não encontrado' });
  }
  res.json(evento);
}

// POST /api/eventos
export async function criar(req, res) {
  // req.body vem vazio (undefined) se o cliente não enviar JSON; ?? {} evita o erro
  const { titulo, local, dataHora, capacidade, preco, status, categoriaId } = req.body ?? {};
  if (!titulo) {
    return res.status(400).json({ erro: 'O campo titulo é obrigatório' });
  }
  if (dataHora !== undefined && Number.isNaN(Date.parse(dataHora))) {
    return res.status(400).json({ erro: 'O campo dataHora precisa ser uma data, como 2026-12-05T18:00' });
  }
  if (!categoriaId) {
    return res.status(400).json({ erro: 'O campo categoriaId é obrigatório' });
  }
  const categoria = await prisma.categoria.findUnique({ where: { id: Number(categoriaId) } });
  if (!categoria) {
    return res.status(400).json({ erro: 'categoriaId não existe' });
  }
  // campos que não chegaram ficam undefined: o banco usa o valor padrão ou deixa vazio
  const novo = await prisma.evento.create({
    data: {
      titulo,
      local,
      dataHora: dataHora === undefined ? undefined : new Date(dataHora),
      capacidade,
      preco,
      status,
      categoriaId: categoria.id,
    },
  });
  res.status(201).json(novo);
}

// PUT /api/eventos/:id
export async function atualizar(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: 'O id precisa ser um número' });
  }
  const existe = await prisma.evento.findUnique({ where: { id } });
  if (!existe) {
    return res.status(404).json({ erro: 'Evento não encontrado' });
  }
  const dados = req.body ?? {};
  if (dados.titulo === '') {
    return res.status(400).json({ erro: 'O campo titulo não pode ficar vazio' });
  }
  if (dados.dataHora !== undefined && Number.isNaN(Date.parse(dados.dataHora))) {
    return res.status(400).json({ erro: 'O campo dataHora precisa ser uma data, como 2026-12-05T18:00' });
  }
  // campos que não chegaram ficam undefined, e o Prisma não os altera
  const atualizado = await prisma.evento.update({
    where: { id },
    data: {
      titulo: dados.titulo,
      local: dados.local,
      dataHora: dados.dataHora === undefined ? undefined : new Date(dados.dataHora),
      capacidade: dados.capacidade,
      preco: dados.preco,
      status: dados.status,
    },
  });
  res.json(atualizado);
}

// DELETE /api/eventos/:id
export async function excluir(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: 'O id precisa ser um número' });
  }
  const existe = await prisma.evento.findUnique({ where: { id } });
  if (!existe) {
    return res.status(404).json({ erro: 'Evento não encontrado' });
  }
  await prisma.evento.delete({ where: { id } });
  res.status(204).send();
}