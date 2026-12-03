// validacao/eventoValidacao.js: confere os dados antes de gravar no banco.
// Junta todos os problemas numa lista e responde 400 com todos eles de uma vez.
import { ErroApi } from '../erros.js';

const STATUS_VALIDOS = ['rascunho', 'publicado', 'esgotado', 'encerrado'];

// parcial = true no PUT: só confere os campos que chegaram
export function validarEvento(dados, parcial = false) {
  const erros = [];
  if (!parcial || dados.titulo !== undefined) {
    if (typeof dados.titulo !== 'string' || dados.titulo.trim() === '') erros.push('titulo é obrigatório e precisa ser um texto');
  }
  if (dados.local !== undefined && dados.local !== null) {
    if (typeof dados.local !== 'string' || dados.local.trim() === '') erros.push('local precisa ser um texto');
  }
  if (dados.dataHora !== undefined && dados.dataHora !== null) {
    if (typeof dados.dataHora !== 'string' || Number.isNaN(Date.parse(dados.dataHora))) erros.push('dataHora precisa ser uma data, como 2026-12-05T18:00');
  }
  if (dados.capacidade !== undefined && dados.capacidade !== null) {
    if (!Number.isInteger(dados.capacidade) || dados.capacidade <= 0) erros.push('capacidade precisa ser um número inteiro maior que zero');
  }
  if (dados.preco !== undefined) {
    if (typeof dados.preco !== 'number' || !Number.isFinite(dados.preco) || dados.preco < 0) erros.push('preco precisa ser um número (zero ou mais)');
  }
  if (dados.status !== undefined) {
    if (!STATUS_VALIDOS.includes(dados.status)) erros.push(`status precisa ser: ${STATUS_VALIDOS.join(', ')}`);
  }
  if (!parcial || dados.categoriaId !== undefined) {
    if (!Number.isInteger(dados.categoriaId) || dados.categoriaId <= 0) erros.push('categoriaId é obrigatório e precisa ser um número inteiro');
  }
  if (dados.descricao !== undefined && dados.descricao !== null) {
    if (typeof dados.descricao !== 'string') erros.push('descricao precisa ser um texto');
  }
  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }
}

// Converte o :id da rota em número. Se não for um inteiro positivo, responde 400.
export function lerId(texto) {
  const id = Number(texto);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApi(400, 'O id precisa ser um número inteiro positivo');
  }
  return id;
}