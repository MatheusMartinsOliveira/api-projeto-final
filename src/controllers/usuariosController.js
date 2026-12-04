import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { lerId } from '../validacao/eventoValidacao.js';


const CARGOS_VALIDOS = ['cliente', 'admin'];
const publico = { id: true, nome: true, email: true, cargo: true, criadoEm: true };

// GET Listar Usuarios
export async function listarUsuarios(req, res) {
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

export function buscarUsuarioPorId(req, res) {
  const id = Number(req.params.id);
  const usuario = usuarios.find((u) => u.id === id);

  if (!usuario) {
    return res.status(404).json({ erro: "Usuário não encontrado" });
  }

  return res.json(usuario);
}

export function criarUsuario(req, res) {
  const { nome, email } = req.body;

  if (!nome || !email) {
    return res.status(400).json({ erro: "Nome e email são obrigatórios" });
  }

  const novoUsuario = {
    id: usuarios.length + 1,
    nome,
    email,
  };

  usuarios.push(novoUsuario);
  return res.status(201).json(novoUsuario);
}

export function atualizarUsuario(req, res) {
  const id = Number(req.params.id);
  const usuario = usuarios.find((u) => u.id === id);

  if (!usuario) {
    return res.status(404).json({ erro: "Usuário não encontrado" });
  }

  const { nome, email } = req.body;

  if (nome) usuario.nome = nome;
  if (email) usuario.email = email;

  return res.json(usuario);
}

export function deletarUsuario(req, res) {
  const id = Number(req.params.id);
  const index = usuarios.findIndex((u) => u.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: "Usuário não encontrado" });
  }

  usuarios.splice(index, 1);
  return res.status(204).send();
}