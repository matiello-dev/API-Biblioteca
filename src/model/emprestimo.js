export class Emprestimo {
  constructor(exemplarId, leitorId) {
    if (!Number.isInteger(exemplarId) || exemplarId <= 0) {
      const erro = new Error("exemplarId é obrigatório e deve ser um número inteiro");
      erro.status = 400;
      throw erro;
    }
    if (!Number.isInteger(leitorId) || leitorId <= 0) {
      const erro = new Error("leitorId é obrigatório e deve ser um número inteiro");
      erro.status = 400;
      throw erro;
    }

    this.exemplarId = exemplarId;
    this.leitorId = leitorId;
    this.prazoDias = 14; // prazo fixo do empréstimo
  }
}

