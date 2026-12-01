import pool from "../database/conexao.js";

export async function listarLeitor() {
  const { rows } = await pool.query(`
    SELECT
      l.id,
      l.nome,
      l.cpf,
      l.email,
      l.telefone,
      l.ativo,
      COUNT(e.id)::int AS emprestimos_abertos
    FROM leitores l
    LEFT JOIN emprestimos e
      ON e.leitor_id = l.id
     AND e.devolvido_em IS NULL
    GROUP BY l.id, l.nome, l.cpf, l.email, l.telefone, l.ativo
    ORDER BY l.nome`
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
    return  row.rows[0]
}
