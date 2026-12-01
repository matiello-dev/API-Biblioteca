import express from "express";
import { fileURLToPath } from "node:url";
import * as livroController from "./controller/livroController.js";
import * as leitorController from "./controller/leitorController.js";
import * as emprestimoController from "./controller/emprestimoController.js";

import pool from "../src/database/conexao.js";


const app = express();
const PORTA = Number(process.env.PORT || 3000);

app.use("/app",express.static("public"))

// Permite que o SimuladorRequest.html seja aberto fora deste projeto.
app.use((request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PATCH,OPTIONS",
  );
  response.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization",
  );

  if (request.method === "OPTIONS") {
    return response.sendStatus(204);
  }

  next();
});

app.use(express.json());

app.get("/status", async (request, response) => {
const { rows } = await pool.query("SELECT now() AS agora");
response.json({ ok: true, banco: rows[0].agora });
});
app.get("/livros", livroController.listarLivros); //lista todos os livros
app.get("/leitores", leitorController.listarLeitores); //lista todos os leitores
app.get("/livros/:id", livroController.obterLivroPorId); //obtem um livro pelo id
app.post("/livros", livroController.criarLivro); //cria um livro 
app.put("/livros/:id", livroController.alterarLivro); //altera um livro pelo id
app.delete("/livros/:id", livroController.deletarLivro); //deleta um livro pelo id
app.get("/livros/:id/exemplares", livroController.obterExemplaresLivros)// obter exemplares livros
app.post("/emprestimos", emprestimoController.emprestarLivro); //empresta um livro
app.patch("/emprestimos/:id/devolver", emprestimoController.devolverEmprestimo); //devolve um livro
app.patch("/emprestimos/:id/renovar", emprestimoController.renovarEmprestimo); //renova um empréstimo

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(PORTA, () => {
    console.log(`API disponível em http://localhost:${PORTA}`);
  });
}

export default app;



app.get("/livros", livroController.listarLivros);