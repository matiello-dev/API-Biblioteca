import * as livroLogic from "../logic/livroLogic.js";

function responderErro(response, error, mensagemPadrao) {
  console.error(mensagemPadrao + ":", error);
  response
    .status(error.status || 500)
    .json({ error: error.status ? error.message : mensagemPadrao });
}

export async function listarLivros(request, response) {
  try {
    response.json(await livroLogic.obterLivros());
  } catch (error) {
    responderErro(response, error, "Erro ao listar livros");
  }
}

export async function obterLivroPorId(request, response) {
  try {
    const { id } = request.params;
    if (id === undefined || isNaN(id)) {
      return response.status(400).json({ error: "ID inválido" });
    }
    const livro = await livroLogic.obterLivroPorId(id);
    if (!livro) {
      return response.status(404).json({ error: "Livro não encontrado" });
    }
    response.json(livro);
  } catch (error) {
    responderErro(response, error, "Erro ao obter livro");
  }
}

export async function criarLivro(request, response) {
  try {
    const { titulo, isbn, ano, editoraId, autorIds } = request.body;
    const livroCriado = await livroLogic.criarLivroCompleto(
      { titulo, isbn, ano, editoraId },
      autorIds
    );
    response.status(201).json(livroCriado);
  } catch (error) {
    responderErro(response, error, "Erro ao criar livro");
  }
}

export async function alterarLivro(request, response) {
  try {
    const { id } = request.params;
    if (id === undefined || isNaN(id)) {
      return response.status(400).json({ error: "ID inválido" });
    }
    await livroLogic.alterarLivro(id, request.body);
    response.json({ message: "Livro atualizado com sucesso" });
  } catch (error) {
    responderErro(response, error, "Erro ao alterar livro");
  }
}

export async function deletarLivro(request, response) {
  try {
    const { id } = request.params;
    if (id === undefined || isNaN(id)) {
      return response.status(400).json({ error: "ID inválido" });
    }
    await livroLogic.deletarLivro(id);
    response.status(204).send();
  } catch (error) {
    responderErro(response, error, "Erro ao deletar livro");
  }
}

export async function obterExemplaresLivros(request, response) {
  try {
    const { id } = request.params;
    if (id === undefined || isNaN(id)) {
      return response.status(400).json({ error: "ID inválido" });
    }
    response.json(await livroLogic.obterExemplaresLivro(id));
  } catch (error) {
    responderErro(response, error, "Erro ao obter exemplares");
  }
}