// Controller de eventos: agora com validação, erros padronizados e a categoria junto.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { validarEvento, lerId } from '../validacao/eventoValidacao.js';

// traz os dados da categoria junto com cada item
const incluir = { categoria: true };

async function buscarOuFalhar(id) {
  const evento = await prisma.evento.findUnique({ where: { id }, include: incluir });
  if (!evento) {
    throw new ErroApi(404, 'Evento não encontrado');
  }
  return evento;
}

async function conferirCategoria(categoriaId) {
  if (categoriaId === undefined) return;
  const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
  if (!categoria) {
    throw new ErroApi(400, 'Dados inválidos', ['categoriaId não existe']);
  }
}

// GET /api/eventos
export async function listar(req, res) {
  const eventos = await prisma.evento.findMany({ include: incluir, orderBy: { id: 'asc' } });
  res.json(eventos);
}

// GET /api/eventos/:id
export async function buscarPorId(req, res) {
  const evento = await buscarOuFalhar(lerId(req.params.id));
  res.json(evento);
}

// POST /api/eventos
export async function criar(req, res) {
  const dados = req.body ?? {};
  validarEvento(dados);
  await conferirCategoria(dados.categoriaId);
  const novo = await prisma.evento.create({
    data: {
      titulo: dados.titulo,
      local: dados.local,
      dataHora: dados.dataHora === undefined ? undefined : new Date(dados.dataHora),
      capacidade: dados.capacidade,
      preco: dados.preco,
      descricao: dados.descricao,
      status: dados.status,
      categoriaId: dados.categoriaId,
    },
    include: incluir,
  });
  res.status(201).json(novo);
}

// PUT /api/eventos/:id
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const dados = req.body ?? {};
  validarEvento(dados, true);
  await conferirCategoria(dados.categoriaId);
  const atualizado = await prisma.evento.update({
    where: { id },
    data: {
      titulo: dados.titulo,
      local: dados.local,
      dataHora: dados.dataHora === undefined ? undefined : new Date(dados.dataHora),
      capacidade: dados.capacidade,
      preco: dados.preco,
      descricao: dados.descricao,
      status: dados.status,
      categoriaId: dados.categoriaId,
    },
    include: incluir,
  });
  res.json(atualizado);
}

// DELETE /api/eventos/:id
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.evento.delete({ where: { id } });
  res.status(204).send();
}

// Extensão opcional · PATCH /api/eventos/:id/status
const STATUS_VALIDOS = ['rascunho', 'publicado', 'esgotado', 'encerrado'];

export async function alterarStatus(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const { status } = req.body ?? {};
  if (!STATUS_VALIDOS.includes(status)) {
    throw new ErroApi(400, 'Dados inválidos', [`status precisa ser: ${STATUS_VALIDOS.join(', ')}`]);
  }
  const atualizado = await prisma.evento.update({ where: { id }, data: { status }, include: incluir });
  res.json(atualizado);
}