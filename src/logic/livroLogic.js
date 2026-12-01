import * as livroRepository from "../repository/livroRepository.js";
import { Livro } from "../model/livro.js";

function erroHttp(status, mensagem) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

export async function obterLivros() {
  return await livroRepository.listarLivros();
}

export async function obterLivroPorId(id) {
  return await livroRepository.obterLivroPorId(id);
}

export async function criarLivroCompleto(dados, autorIds) {
  const livro = new Livro(dados.titulo, dados.isbn, dados.ano, dados.editoraId); // 400

  if (!Array.isArray(autorIds) || autorIds.length === 0 || !autorIds.every(Number.isInteger)) {
    throw erroHttp(400, "autorIds é obrigatório e deve ser uma lista de números inteiros");
  }
  const autoresUnicos = [...new Set(autorIds)];

  const editora = await livroRepository.obterEditoraPorId(livro.editoraId);
  if (!editora) throw erroHttp(400, "Editora não encontrada");

  for (const autorId of autoresUnicos) {
    const autor = await livroRepository.obterAutorPorId(autorId);
    if (!autor) throw erroHttp(400, `Autor ${autorId} não encontrado`);
  }

  const isbnExistente = await livroRepository.obterISBNExistente(livro.isbn);
  if (isbnExistente) throw erroHttp(409, "ISBN já existente");

  return await livroRepository.criarLivroCompleto(livro, autoresUnicos);
}

export async function alterarLivro(id, dados) {
  const atual = await livroRepository.obterLivroPorId(id);
  if (!atual) throw erroHttp(404, "Livro não encontrado");

  const livro = new Livro(dados.titulo, dados.isbn, dados.ano, dados.editoraId); // 400

  const editora = await livroRepository.obterEditoraPorId(livro.editoraId);
  if (!editora) throw erroHttp(400, "Editora não encontrada");

  const isbnExistente = await livroRepository.obterISBNExistente(livro.isbn);
  if (isbnExistente && isbnExistente.id !== Number(id)) {
    throw erroHttp(409, "ISBN já existente em outro livro");
  }

  await livroRepository.alterarLivro(id, livro);
}

export async function deletarLivro(id) {
  const livro = await livroRepository.obterLivroPorId(id);
  if (!livro) throw erroHttp(404, "Livro não encontrado");

  const exemplares = await livroRepository.obterExemplaresLivros(id);
  if (exemplares.length > 0) {
    throw erroHttp(409, "Livro possui exemplares cadastrados e não pode ser excluído");
  }

  await livroRepository.deletarLivro(id);
}

export async function obterExemplaresLivro(id) {
  const livro = await livroRepository.obterLivroPorId(id);
  if (!livro) throw erroHttp(404, "Livro não encontrado");

  return await livroRepository.obterExemplaresLivros(id);
}