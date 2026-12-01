import * as emprestimoLogic from "../logic/emprestimoLogic.js";

export async function emprestarLivro(request, response) {
  try {
    const { exemplarId, leitorId } = request.body;
    if (!exemplarId || !leitorId) {
      response.status(400).json({ error: "exemplarId e leitorId são obrigatórios" });
      return;
    }
    const emprestimo = await emprestimoLogic.emprestarLivro(exemplarId, leitorId);
    response.status(201).json(emprestimo);
  } catch (error) {
    console.error("Erro ao emprestar exemplar:", error);
    response.status(error.status || 500).json({ error: error.status ? error.message : "Erro ao emprestar exemplar" });
  }
}

export async function devolverEmprestimo(request, response) {
  try {
    const { id } = request.params;
    if (id === undefined || isNaN(id)) {
      return response.status(400).json({ error: "ID inválido" });
    }
    const emprestimo = await emprestimoLogic.devolverEmprestimo(Number(id));
    response.json(emprestimo);
  } catch (error) {
    console.error("Erro ao devolver empréstimo:", error);
    response
      .status(error.status || 500)
      .json({ error: error.status ? error.message : "Erro ao devolver empréstimo" });
  }
}

export async function renovarEmprestimo(request, response) {
  try {
    const { id } = request.params;
    if (id === undefined || isNaN(id)) {
      return response.status(400).json({ error: "ID inválido" });
    }
    const emprestimo = await emprestimoLogic.renovarEmprestimo(Number(id));
    response.json(emprestimo);
  } catch (error) {
    console.error("Erro ao renovar empréstimo:", error);
    response.status(error.status || 500).json({ error: error.status ? error.message : "Erro ao renovar empréstimo" });
  }
}