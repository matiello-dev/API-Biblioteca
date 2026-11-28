# API Biblioteca

API REST para gerenciamento de uma biblioteca, desenvolvida com **Node.js**, **Express** e **PostgreSQL**. O projeto organiza as operações em camadas de controllers, lógica de negócio, repositórios e modelos.
## Integrantes

- Jhonatan
- Gabriel Mederico
- Felipe

## Tecnologias utilizadas

- [Node.js](https://nodejs.org/)
- [Express 5](https://expressjs.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [node-postgres (pg)](https://node-postgres.com/)
- [Nodemon](https://nodemon.io/) para desenvolvimento
- [Supabase](https://supabase.com/) como serviço de banco de dados PostgreSQL

## Funcionalidades

Com base nas rotas e módulos presentes no projeto, a API contempla:

- Listagem de livros;
- Consulta de um livro pelo ID;
- Cadastro de livros com associação a autores;
- Atualização de dados de um livro;
- Exclusão de livros;
- Listagem de leitores;
- Consulta dos exemplares associados a um livro;
- Rota de status para verificar a conexão com o banco de dados;
- Estrutura inicial para operações de empréstimo.

## Estrutura do projeto

```text
API-Biblioteca/
├── src/
│   ├── bancoExemplo/
│   │   └── banco-biblioteca.sql
│   ├── controller/
│   │   ├── emprestimoController.js
│   │   ├── leitorController.js
│   │   └── livroController.js
│   ├── database/
│   │   └── conexao.js
│   ├── logic/
│   │   ├── emprestimoLogic.js
│   │   ├── leitorLogic.js
│   │   └── livroLogic.js
│   ├── model/
│   │   ├── emprestimo.js
│   │   ├── leitores.js
│   │   └── livro.js
│   ├── repository/
│   │   ├── emprestimoRepository.js
│   │   ├── leitorRepository.js
│   │   ├── livroRepository.js
│   │   └── repository.js
│   └── server.js
├── .env.EXAMPLE
├── .gitignore
└── package.json
```

## Banco de dados

O projeto utiliza PostgreSQL. O script de criação e carga inicial está em:

`src/bancoExemplo/banco-biblioteca.sql`

O banco contém as tabelas:

- `editoras`
- `autores`
- `livros`
- `livro_autor` — relacionamento entre livros e autores;
- `exemplares`
- `leitores`
- `emprestimos`

O script SQL recria as tabelas e insere dados de exemplo. **Atenção:** ao executá-lo novamente, as tabelas existentes são apagadas e recriadas, portanto os dados anteriores serão perdidos.

## Como executar o projeto

### 1. Pré-requisitos

Instale:

- Node.js e npm;
- Um banco PostgreSQL, local ou hospedado no Supabase.

### 2. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
cd API-Biblioteca
```

Substitua `URL_DO_REPOSITORIO` pelo endereço do repositório Git.

### 3. Instale as dependências

```bash
npm install
```

### 4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, usando `.env.EXAMPLE` como referência:

```env
DATABASE_URL=postgresql://USUARIO:SENHA@HOST:PORTA/NOME_DO_BANCO
PORT=3000
```

Ajuste os dados de conexão conforme as informações fornecidas pelo seu banco. Não compartilhe nem envie o arquivo `.env` ao GitHub. Ele já está listado no `.gitignore`.

### 5. Prepare o banco de dados

No PostgreSQL ou no SQL Editor do Supabase, execute o conteúdo de:

```text
src/bancoExemplo/banco-biblioteca.sql
```

Esse script cria as tabelas e popula o banco com registros de exemplo.

### 6. Inicie a API

Modo normal:

```bash
npm start
```

Modo de desenvolvimento, com reinicialização automática:

```bash
npm run dev
```

Por padrão, a API utiliza a porta `3000`. Se a variável `PORT` estiver configurada, ela será utilizada.

Quando o servidor iniciar, acesse:

`http://localhost:3000`

## Endpoints disponíveis

A URL base local é `http://localhost:3000`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/status` | Verifica a API e a conexão com o banco |
| GET | `/livros` | Lista os livros |
| GET | `/livros/:id` | Busca um livro pelo ID |
| POST | `/livros` | Cadastra um livro e associa autores |
| PATCH | `/livros/:id` | Atualiza os dados de um livro |
| DELETE | `/livros/:id` | Exclui um livro |
| GET | `/leitores` | Lista os leitores |
| GET | `/livros/:id/exemplares` | Lista os exemplares de um livro |
| POST | `/emprestimos` | Rota prevista para realizar empréstimo |

### Exemplos de requisição

**Verificar o status da API**

```http
GET http://localhost:3000/status
```

**Listar livros**

```http
GET http://localhost:3000/livros
```

**Consultar um livro**

```http
GET http://localhost:3000/livros/1
```

**Cadastrar um livro**

```http
POST http://localhost:3000/livros
Content-Type: application/json
```

```json
{
  "titulo": "Exemplo de título de livro",
  "isbn": "1234567890123",
  "ano": 2024,
  "editoraId": 1,
  "autorIds": [1]
}
```

**Atualizar um livro**

```http
PATCH http://localhost:3000/livros/1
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

**Listar leitores**

```http
GET http://localhost:3000/leitores
```

**Consultar exemplares de um livro**

```http
GET http://localhost:3000/livros/1/exemplares
```

## Organização da arquitetura

O código está dividido em camadas para separar as responsabilidades:

- **Controller:** recebe as requisições HTTP, chama a lógica e devolve as respostas.
- **Logic:** concentra as regras e validações de negócio.
- **Repository:** executa as consultas SQL e acessa os dados no PostgreSQL.
- **Model:** representa as entidades e realiza validações dos dados.
- **Database:** configura o pool de conexão com o PostgreSQL.

## Observações de desenvolvimento

O projeto contém módulos de empréstimo, mas essa funcionalidade ainda precisa de revisão e integração completa antes de ser considerada operacional. A rota `POST /emprestimos` está registrada no servidor, porém a referência ao controller deve ser corrigida para utilizar `emprestimoController`. Também é necessário revisar a implementação da lógica e do repositório de empréstimos.

O arquivo `SimuladorRequest.html`, caso seja utilizado localmente para testar requisições, está ignorado pelo Git conforme o `.gitignore`.

## Autor

Projeto acadêmico desenvolvido como trabalho de programação e banco de dados.
