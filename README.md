# API Biblioteca

API REST para gerenciamento de uma biblioteca, desenvolvida com **Node.js**, **Express 5** e **PostgreSQL**. Permite cadastrar e consultar livros, listar leitores e controlar empréstimos de exemplares (com devolução, renovação e multa por atraso).

O código é organizado em camadas: **controller → logic → repository → banco**, com **models** para validação dos dados de entrada.

## Integrantes

- Jhonatan
- Felipe
- Gabriel

## Tecnologias

- [Node.js](https://nodejs.org/) (versão 20.6 ou superior, pois o projeto usa `node --env-file`)
- [Express 5](https://expressjs.com/)
- [PostgreSQL](https://www.postgresql.org/) via [node-postgres (`pg`)](https://node-postgres.com/)
- [Supabase](https://supabase.com/) como banco PostgreSQL hospedado
- [Nodemon](https://nodemon.io/) para desenvolvimento

## Estrutura do projeto

```text
API-Biblioteca/
├── src/
│   ├── bancoExemplo/
│   │   └── banco-biblioteca.sql      # criação das tabelas + dados de exemplo
│   ├── controller/
│   │   ├── emprestimoController.js
│   │   ├── leitorController.js
│   │   └── livroController.js
│   ├── database/
│   │   └── conexao.js                # pool de conexão com o PostgreSQL
│   ├── logic/
│   │   ├── emprestimoLogic.js        # regras de negócio dos empréstimos
│   │   ├── leitorLogic.js
│   │   └── livroLogic.js
│   ├── model/
│   │   ├── emprestimo.js
│   │   ├── leitores.js
│   │   └── livro.js
│   ├── repository/
│   │   ├── emprestimoRepository.js
│   │   ├── leitorRepository.js
│   │   └── livroRepository.js
│   └── server.js                     # rotas e inicialização do servidor
├── .env.EXAMPLE
├── .gitignore
├── package.json
└── README.md
```

### Responsabilidade de cada camada

| Camada | Função |
|---|---|
| **Controller** | Recebe a requisição HTTP, valida o `id` da rota, chama a lógica e devolve a resposta/código de status. |
| **Logic** | Regras de negócio (ex.: limite de empréstimos, ISBN duplicado, livro com exemplares não pode ser excluído). |
| **Model** | Classes que validam os dados recebidos (`Livro`, `Emprestimo`) e lançam erro 400 quando inválidos. |
| **Repository** | Consultas SQL no PostgreSQL, incluindo transações. |
| **Database** | Configuração do pool de conexões. |

## Banco de dados

O script `src/bancoExemplo/banco-biblioteca.sql` cria e popula as tabelas:

| Tabela | Descrição |
|---|---|
| `editoras` | Editoras dos livros |
| `autores` | Autores |
| `livros` | Livros (título, ISBN de 13 caracteres, ano, editora) |
| `livro_autor` | Relação N:N entre livros e autores |
| `exemplares` | Cópias físicas de um livro (`disponivel`, `emprestado`, `manutencao` ou `perdido`) |
| `leitores` | Leitores (nome, CPF, e-mail, telefone, ativo) |
| `emprestimos` | Empréstimos (datas de empréstimo, prazo e devolução, multa) |

Restrições importantes definidas no banco:

- ISBN, CPF, e-mail e código do exemplar são únicos;
- o prazo máximo de um empréstimo é de 30 dias;
- um exemplar só pode ter **um empréstimo em aberto** por vez.

> **Atenção:** o script apaga (`DROP TABLE`) e recria todas as tabelas. Ao executá-lo novamente, os dados atuais são perdidos e voltam aos dados iniciais.

## Como executar

### 1. Pré-requisitos

- Node.js 20.6+ e npm
- Um banco PostgreSQL (local ou no Supabase)

### 2. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd API-Biblioteca
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, usando o `.env.EXAMPLE` como modelo:

```env
DATABASE_URL=postgresql://USUARIO:SENHA@HOST:PORTA/NOME_DO_BANCO
PORT=3000
```

- `DATABASE_URL`: string de conexão do PostgreSQL (no Supabase: *Project Settings → Database → Connection string*).
- `PORT`: porta da API (opcional, o padrão é `3000`).

O arquivo `.env` está no `.gitignore` e **não deve ser enviado ao GitHub**.

### 5. Preparar o banco

No SQL Editor do Supabase (ou em qualquer cliente PostgreSQL), execute todo o conteúdo de `src/bancoExemplo/banco-biblioteca.sql`.

### 6. Iniciar a API

```bash
npm start       # execução normal
npm run dev     # desenvolvimento, com reinício automático (nodemon)
```

A API ficará disponível em `http://localhost:3000`.

## Endpoints

URL base: `http://localhost:3000`

| Método | Rota | Descrição |
|---|---|---|
| GET | `/status` | Verifica a API e a conexão com o banco |
| GET | `/livros` | Lista os livros (com editora e autores) |
| GET | `/livros/:id` | Busca um livro pelo ID |
| POST | `/livros` | Cadastra um livro e associa autores |
| PUT | `/livros/:id` | Altera os dados de um livro |
| DELETE | `/livros/:id` | Exclui um livro (somente se não tiver exemplares) |
| GET | `/livros/:id/exemplares` | Lista os exemplares de um livro |
| GET | `/leitores` | Lista os leitores com a quantidade de empréstimos em aberto |
| POST | `/emprestimos` | Realiza o empréstimo de um exemplar |
| PATCH | `/emprestimos/:id/devolver` | Registra a devolução (calcula multa se houver atraso) |
| PATCH | `/emprestimos/:id/renovar` | Renova o empréstimo por mais 14 dias |

### Exemplos de requisição

**Status da API**

```http
GET /status
```

```json
{ "ok": true, "banco": "2026-12-03T21:49:00.000Z" }
```

**Cadastrar um livro**

```http
POST /livros
Content-Type: application/json
```

```json
{
  "titulo": "Exemplo de título de livro",
  "isbn": "1234567890123",
  "ano": 2024,
  "editoraId": 1,
  "autorIds": [1, 2]
}
```

Retorna `201` com o livro criado.

**Alterar um livro**

```http
PUT /livros/1
Content-Type: application/json
```

```json
{
  "titulo": "Novo título do livro",
  "isbn": "1234567890123",
  "ano": 2025,
  "editoraId": 1
}
```

Retorna `{ "message": "Livro atualizado com sucesso" }`.

**Excluir um livro**

```http
DELETE /livros/1
```

Retorna `204` (sem corpo).

**Realizar um empréstimo**

```http
POST /emprestimos
Content-Type: application/json
```

```json
{
  "exemplarId": 1,
  "leitorId": 1
}
```

Retorna `201` com os dados do empréstimo.

**Devolver um empréstimo**

```http
PATCH /emprestimos/1/devolver
```

**Renovar um empréstimo**

```http
PATCH /emprestimos/1/renovar
```

## Regras de negócio

### Livros

- Todos os campos são obrigatórios: `titulo` (4 a 150 caracteres), `isbn` (exatamente 13 caracteres), `ano` (entre 1450 e 2100) e `editoraId`.
- `autorIds` deve ser uma lista não vazia de números inteiros, e todos os autores precisam existir.
- A editora precisa existir.
- Não é permitido repetir o ISBN de outro livro.
- Um livro que possui exemplares cadastrados não pode ser excluído.

### Empréstimos

- O prazo inicial é de **14 dias**.
- O exemplar precisa estar `disponivel` e o leitor precisa estar ativo.
- O leitor pode ter no máximo **3 empréstimos em aberto**.
- Leitor com empréstimo **atrasado** não pode fazer novos empréstimos.
- Ao devolver, a multa é de **R$ 1,00 por dia de atraso**.
- Cada renovação adiciona **14 dias**, e o prazo total do empréstimo não pode passar de **30 dias**.
- Empréstimos já devolvidos não podem ser devolvidos nem renovados novamente.

## Códigos de resposta

| Código | Significado |
|---|---|
| 200 | Requisição realizada com sucesso |
| 201 | Registro criado |
| 204 | Exclusão realizada, sem conteúdo |
| 400 | Dados inválidos ou ID inválido |
| 404 | Registro não encontrado |
| 409 | Conflito com as regras de negócio (ex.: ISBN duplicado, exemplar indisponível) |
| 500 | Erro interno do servidor |

Os erros são retornados no formato:

```json
{ "error": "Mensagem explicando o problema" }
```

## Observações

- A rota `GET /leitores` apenas lista os leitores; ainda não há rota para cadastrá-los.
- O servidor libera CORS para qualquer origem, para permitir testes a partir de um arquivo HTML local (`SimuladorRequest.html`, ignorado pelo Git).

## Projeto acadêmico

Trabalho integrado de Programação Orientada a Objetos e Banco de Dados.
