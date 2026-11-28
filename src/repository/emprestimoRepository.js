import pool from "../database/db.js";

export async function criarEmprestimo(emprestimo) {
  await pool.query("INSERT INTO emprestimos (exemplar_id, leitor_id, emprestado_em, devolver_em, multa) VALUES ($1, $2, $3, $4, $5)", [emprestimo.exemplar_id, emprestimo.leitor_id, emprestimo.emprestado_em, emprestimo.devolver_em, emprestimo.multa]);
}