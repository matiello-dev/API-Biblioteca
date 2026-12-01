import pool from "../database/conexao.js";

// empréstimos em aberto do leitor e quantos deles estão atrasados
export async function resumoEmprestimosAbertos(leitorId) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int AS abertos,
       COUNT(*) FILTER (WHERE devolver_ate < CURRENT_DATE)::int AS atrasados
     FROM emprestimos
     WHERE leitor_id = $1 AND devolvido_em IS NULL`,
    [leitorId]
  );
  return rows[0];
}

export async function criarEmprestimo(emprestimo) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO emprestimos (exemplar_id, leitor_id, emprestado_em, devolver_ate)
       VALUES ($1, $2, CURRENT_DATE, CURRENT_DATE + $3::int)
       RETURNING id, exemplar_id, leitor_id,
                 emprestado_em::text AS emprestado_em,
                 devolver_ate::text AS devolver_ate,
                 devolvido_em, multa`,
      [emprestimo.exemplarId, emprestimo.leitorId, emprestimo.prazoDias]
    );
    await client.query(
      "UPDATE exemplares SET estado = 'emprestado' WHERE id = $1",
      [emprestimo.exemplarId]
    );
    await client.query("COMMIT");
    return rows[0];
  } catch (erro) {
    await client.query("ROLLBACK");
    if (erro.code === "23505") { // índice único: exemplar já tem empréstimo em aberto
      const erro409 = new Error("Exemplar já possui um empréstimo em aberto");
      erro409.status = 409;
      throw erro409;
    }
    throw erro;
  } finally {
    client.release();
  }
}

export async function obterEmprestimoPorId(id) {
  const { rows } = await pool.query(
    `SELECT
       id,
       exemplar_id,
       leitor_id,
       emprestado_em::text AS emprestado_em,
       devolver_ate::text AS devolver_ate,
       devolvido_em::text AS devolvido_em,
       multa,
       GREATEST(CURRENT_DATE - devolver_ate, 0) AS dias_atraso
     FROM emprestimos
     WHERE id = $1`,
    [id]
  );
  return rows[0];
}

export async function registrarDevolucao(id, exemplarId, multa) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // o "devolvido_em IS NULL" impede devolver duas vezes o mesmo empréstimo
    const { rowCount } = await client.query(
      `UPDATE emprestimos
       SET devolvido_em = CURRENT_DATE, multa = $1
       WHERE id = $2 AND devolvido_em IS NULL`,
      [multa, id]
    );
    if (rowCount === 0) {
      const erro = new Error("Empréstimo já foi devolvido");
      erro.status = 409;
      throw erro;
    }

    await client.query(
      "UPDATE exemplares SET estado = 'disponivel' WHERE id = $1",
      [exemplarId]
    );

    await client.query("COMMIT");
  } catch (erro) {
    await client.query("ROLLBACK");
    throw erro;
  } finally {
    client.release();
  }
  return obterEmprestimoPorId(id);
}

export async function renovarEmprestimo(id, dias) {
  const { rows } = await pool.query(
    `UPDATE emprestimos
     SET devolver_ate = devolver_ate + $1::int
     WHERE id = $2 AND devolvido_em IS NULL
     RETURNING id, exemplar_id, leitor_id,
               emprestado_em::text AS emprestado_em,
               devolver_ate::text AS devolver_ate,
               devolvido_em::text AS devolvido_em,
               multa`,
    [dias, id]
  );
  return rows[0];
}