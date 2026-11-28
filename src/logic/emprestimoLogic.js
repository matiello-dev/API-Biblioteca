import * as emprestimoRepository from "../repository/emprestimoRepository.js";
import { Emprestimo } from "../model/emprestimo.js" 
import { obterExemplaresLivros } from "../repository/livroRepository.js"
import { leitorPorId } from "../repository/leitorRepository.js"
 
export async function emprestarLivro(livroId, usuarioId) {
  const livro = await emprestimoRepository.obterLivroPorId(livroId);
  const leitor = await leitorPorId(id)
    if(!leitor){
      const erro = new Error("Leitor não encontrado");
      erro.status = 404;
      throw erro;
    }
    
    if (!livro) {
      const erro = new Error("Livro não encontrado");
      erro.status = 404;
      throw erro;
    }
    const emprestimo = new Emprestimo()
  return await emprestimoRepository.criarEmprestimo(emprestimo);
}