# API do Sistema de Gerenciamento de Clínica Médica

Uma API simples e direta em Node.js para gerenciar uma clínica médica, construída com Express.js e PostgreSQL.

## Pré-requisitos

- Node.js (v14 ou superior)
- Banco de dados PostgreSQL
- npm ou yarn

## Configuração

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   - Copie `.env.example` para `.env`
   - Atualize os dados de conexão com o banco no `.env`:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=clinica_medica
   DB_USER=seu_usuario
   DB_PASSWORD=sua_senha
   PORT=3000
   NODE_ENV=development
   ```

3. **Inicie o servidor:**
   ```bash
   # Modo de desenvolvimento (reinicia automaticamente)
   npm run dev
   
   # Modo de produção
   npm start
   ```

## Endpoints da API

### Pacientes

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/pacientes` | Lista todos os pacientes |
| GET | `/api/pacientes/:id` | Busca paciente pelo ID |
| POST | `/api/pacientes` | Cadastra novo paciente |
| PUT | `/api/pacientes/:id` | Atualiza paciente |
| DELETE | `/api/pacientes/:id` | Exclui paciente |

### Estrutura dos Dados do Paciente

```json
{
  "id_pessoa": 1,
  "nome": "João Silva",
  "cpf": "123.456.789-00",
  "telefone": "(11) 99999-9999",
  "email": "joao@email.com",
  "endereco": "Rua das Flores, 123",
  "data_nascimento": "1990-01-15",
  "id_convenio": 1,
  "convenio_nome": "Unimed"
}
```

### Exemplos de Requisições

**Cadastrar Paciente:**
```bash
POST /api/pacientes
Content-Type: application/json

{
  "nome": "João Silva",
  "cpf": "123.456.789-00",
  "telefone": "(11) 99999-9999",
  "email": "joao@email.com",
  "endereco": "Rua das Flores, 123",
  "data_nascimento": "1990-01-15",
  "id_convenio": 1
}
```

**Atualizar Paciente:**
```bash
PUT /api/pacientes/1
Content-Type: application/json

{
  "nome": "João Silva Santos",
  "cpf": "123.456.789-00",
  "telefone": "(11) 88888-8888",
  "email": "joao.santos@email.com",
  "endereco": "Rua das Rosas, 456",
  "data_nascimento": "1990-01-15",
  "id_convenio": 2
}
```

## Estrutura do Projeto

```
src/
├── config/
│   └── database.js      # Configuração da conexão com o banco
├── controllers/
│   └── pacienteController.js  # Operações CRUD de pacientes
├── routes/
│   └── pacienteRoutes.js      # Definição das rotas de pacientes
└── server.js            # Ponto de entrada da aplicação
```

## Funcionalidades

- ✅ CRUD completo de pacientes
- ✅ Documentação interativa da API com Swagger
- ✅ Transações no banco para garantir a integridade dos dados
- ✅ Tratamento adequado de erros
- ✅ Validação dos dados de entrada
- ✅ Tratamento dos relacionamentos de chave estrangeira
- ✅ Código limpo e organizado
- ✅ Consultas em SQL puro (sem ORM)

## Esquema do Banco de Dados

A API segue o esquema de banco definido em `.github/instructions/instructions.instructions.md`, com os relacionamentos corretos entre as tabelas `Pessoa`, `Paciente` e `Convenio`.