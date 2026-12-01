import * as emprestimoRepository from "../repository/emprestimoRepository.js";
import { Emprestimo } from "../model/emprestimo.js";
import { leitorPorId , obterExemplaresLivros} from "../repository/leitorRepository.js";

const LIMITE_EMPRESTIMOS_ABERTOS = 3;

export async function emprestarLivro(exemplarId, leitorId) {
  const emprestimo = new Emprestimo(exemplarId, leitorId); // 400

  const exemplar = await emprestimoRepository.obterExemplaresLivros(exemplarId);
  if (!exemplar) {
    const erro = new Error("Exemplar não encontrado");
    erro.status = 404;
    throw erro;
  }

  const leitor = await leitorPorId(leitorId);
  if (!leitor) {
    const erro = new Error("Leitor não encontrado");
    erro.status = 404;
    throw erro;
  }

  if (exemplar.estado !== "disponivel") {
    const erro = new Error("Exemplar não está disponível");
    erro.status = 409;
    throw erro;
  }
  if (!leitor.ativo) {
    const erro = new Error("Leitor inativo");
    erro.status = 409;
    throw erro;
  }

  const resumo = await emprestimoRepository.resumoEmprestimosAbertos(leitorId);
  if (resumo.atrasados > 0) {
    const erro = new Error("Leitor possui empréstimo atrasado");
    erro.status = 409;
    throw erro;
  }
  if (resumo.abertos >= LIMITE_EMPRESTIMOS_ABERTOS) {
    const erro = new Error("Leitor já possui 3 empréstimos em aberto");
    erro.status = 409;
    throw erro;
  }

  return await emprestimoRepository.criarEmprestimo(emprestimo);
}

const VALOR_MULTA_POR_DIA = 1; // R$ 1,00 por dia de atraso

export async function devolverEmprestimo(id) {
  const emprestimo = await emprestimoRepository.obterEmprestimoPorId(id);
  if (!emprestimo) {
    const erro = new Error("Empréstimo não encontrado");
    erro.status = 404;
    throw erro;
  }
  if (emprestimo.devolvido_em) {
    const erro = new Error("Empréstimo já foi devolvido");
    erro.status = 409;
    throw erro;
  }

  const multa = emprestimo.dias_atraso * VALOR_MULTA_POR_DIA; // 0 se não atrasou

  return await emprestimoRepository.registrarDevolucao(id, emprestimo.exemplar_id, multa);
}