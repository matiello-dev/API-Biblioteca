import pool from "../database/conexao.js";

export async function listarLeitor(id) {
  const { rows } = await pool.query( `
    SELECT
      id,
      nome,
      cpf,
      email,
      telefone,
      ativo
    FROM leitores
    ORDER BY nome`
  );
  return rows;
}
export async function leitorPorId(id){
  const row = await pool.query(`
    SELECT
      id,
      nome,
      cpf,
      email,
      telefone,
      ativo
    FROM leitores
    WHERE id = $1 `, [id])
}
