const db = require('../config/database');

// ---------------------------------------------------------------------
// Pacientes no modelo do grupo 11 (01_esquema.sql):
//   paciente(id_paciente, cpf, nome, data_nascimento, telefone, email,
//            logradouro, numero, complemento, bairro, cep)
//   cep(cep, cidade, uf)
//   convênio do paciente = carteirinha válida hoje -> convenio
// CPF e CEP ficam só com dígitos no banco; a API formata na saída.
// ---------------------------------------------------------------------

// Colunas comuns à lista e ao detalhe
const COLUNAS_PACIENTE = `
    p.id_paciente,
    p.nome,
    regexp_replace(p.cpf, '(\\d{3})(\\d{3})(\\d{3})(\\d{2})', '\\1.\\2.\\3-\\4') AS cpf,
    to_char(p.data_nascimento, 'YYYY-MM-DD')                                        AS data_nascimento,
    date_part('year', age(p.data_nascimento))::int                                  AS idade,
    p.telefone,
    p.email,
    p.logradouro,
    p.numero,
    p.complemento,
    p.bairro,
    regexp_replace(p.cep, '(\\d{5})(\\d{3})', '\\1-\\2')                            AS cep,
    c.cidade,
    c.uf,
    conv.nome   AS convenio_nome,
    cart.numero AS carteirinha_numero`;

const JUNCOES_PACIENTE = `
  FROM paciente p
  JOIN cep c ON c.cep = p.cep
  LEFT JOIN LATERAL (
    SELECT ca.numero, ca.id_convenio
    FROM carteirinha ca
    WHERE ca.id_paciente = p.id_paciente
      AND CURRENT_DATE BETWEEN ca.validade_inicio AND ca.validade_fim
    ORDER BY ca.validade_inicio DESC
    LIMIT 1
  ) cart ON TRUE
  LEFT JOIN convenio conv ON conv.id_convenio = cart.id_convenio`;

// Detalhe de um paciente: inclui o total de consultas (conta só para ele)
const SELECT_PACIENTE = `
  SELECT ${COLUNAS_PACIENTE},
    (SELECT count(*) FROM consulta co WHERE co.id_paciente = p.id_paciente)::int AS total_consultas
  ${JUNCOES_PACIENTE}`;

const getPacienteByIdInternal = async (id, client = db) => {
  const result = await client.query(`${SELECT_PACIENTE} WHERE p.id_paciente = $1`, [id]);
  return result.rows[0] || null;
};

const soDigitos = (valor) => (valor == null ? '' : String(valor).replace(/\D/g, ''));
const vazioParaNull = (valor) => (valor == null || String(valor).trim() === '' ? null : String(valor).trim());

// Lê e valida o corpo da requisição. Devolve { dados } ou { erro }.
const lerPaciente = (body) => {
  const dados = {
    nome: vazioParaNull(body.nome),
    cpf: soDigitos(body.cpf),
    data_nascimento: vazioParaNull(body.data_nascimento),
    telefone: vazioParaNull(body.telefone),
    email: vazioParaNull(body.email),
    logradouro: vazioParaNull(body.logradouro),
    numero: vazioParaNull(body.numero),
    complemento: vazioParaNull(body.complemento),
    bairro: vazioParaNull(body.bairro),
    cep: soDigitos(body.cep),
    cidade: vazioParaNull(body.cidade),
    uf: vazioParaNull(body.uf) && String(body.uf).trim().toUpperCase(),
  };

  const obrigatorios = ['nome', 'data_nascimento', 'telefone', 'logradouro', 'numero', 'bairro', 'cidade', 'uf'];
  const faltando = obrigatorios.filter((campo) => !dados[campo]);
  if (faltando.length) return { erro: `Campos obrigatórios não informados: ${faltando.join(', ')}` };
  if (dados.cpf.length !== 11) return { erro: 'CPF deve ter 11 dígitos' };
  if (dados.cep.length !== 8) return { erro: 'CEP deve ter 8 dígitos' };
  if (!/^[A-Z]{2}$/.test(dados.uf)) return { erro: 'UF deve ter 2 letras (ex.: MG)' };
  return { dados };
};

// Traduz erros do PostgreSQL em mensagens para a tela
const responderErroBanco = (res, error, acao) => {
  console.error(`Erro ao ${acao} paciente:`, error.message);
  const mensagens = {
    uq_paciente_cpf: 'Já existe um paciente com esse CPF',
    fk_consulta_paciente: 'Este paciente tem consultas registradas e não pode ser excluído (histórico clínico)',
    fk_carteirinha_paciente: 'Este paciente tem carteirinha de convênio cadastrada e não pode ser excluído',
    ck_paciente_email: 'E-mail inválido',
    ck_paciente_cpf: 'CPF inválido',
    ck_paciente_nascimento: 'Data de nascimento inválida',
  };
  if (mensagens[error.constraint]) return res.status(400).json({ error: mensagens[error.constraint] });
  if (['23505', '23503', '23514', '22001', '22007', '22008'].includes(error.code)) {
    return res.status(400).json({ error: `Dados inválidos: ${error.message}` });
  }
  return res.status(500).json({ error: `Falha ao ${acao} paciente` });
};

// Garante que o CEP existe antes de gravar o paciente (relatório, seção 6.4)
const garantirCep = (client, dados) =>
  client.query(
    'INSERT INTO cep (cep, cidade, uf) VALUES ($1, $2, $3) ON CONFLICT (cep) DO NOTHING',
    [dados.cep, dados.cidade, dados.uf]
  );

// GET /api/pacientes?busca=ana&pagina=1&limite=50
// A carga oficial tem 20 mil pacientes, então a lista é paginada e a busca
// (por nome ou CPF) é feita no banco. Resposta: { total, pagina, limite, pacientes }
const getAllPacientes = async (req, res) => {
  const busca = String(req.query.busca || '').trim();
  const digitos = soDigitos(busca);
  const limite = Math.min(Math.max(parseInt(req.query.limite, 10) || 50, 1), 200);
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);

  const filtro = `
    WHERE $1 = ''
       OR p.nome ILIKE '%' || regexp_replace($1, '\\s+', '%', 'g') || '%'   -- "ana silva" acha "Ana Maria Silva"
       OR ($2 <> '' AND p.cpf LIKE $2 || '%')`;
  try {
    const [lista, contagem] = await Promise.all([
      db.query(
        `SELECT ${COLUNAS_PACIENTE}
         ${JUNCOES_PACIENTE}
         ${filtro}
         ORDER BY p.nome, p.id_paciente
         LIMIT $3 OFFSET $4`,
        [busca, digitos, limite, (pagina - 1) * limite]
      ),
      db.query(`SELECT count(*)::int AS total FROM paciente p ${filtro}`, [busca, digitos]),
    ]);
    res.json({ total: contagem.rows[0].total, pagina, limite, pacientes: lista.rows });
  } catch (error) {
    responderErroBanco(res, error, 'listar');
  }
};

// GET /api/pacientes/:id
const getPacienteById = async (req, res) => {
  try {
    const paciente = await getPacienteByIdInternal(req.params.id);
    if (!paciente) return res.status(404).json({ error: 'Paciente não encontrado' });
    res.json(paciente);
  } catch (error) {
    responderErroBanco(res, error, 'buscar');
  }
};

// POST /api/pacientes
const createPaciente = async (req, res) => {
  const { dados, erro } = lerPaciente(req.body);
  if (erro) return res.status(400).json({ error: erro });

  const client = await db.pool.connect();   // a transação precisa ficar numa conexão só
  try {
    await client.query('BEGIN');
    await garantirCep(client, dados);
    const result = await client.query(
      `INSERT INTO paciente (cpf, nome, data_nascimento, telefone, email,
                             logradouro, numero, complemento, bairro, cep)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id_paciente`,
      [dados.cpf, dados.nome, dados.data_nascimento, dados.telefone, dados.email,
       dados.logradouro, dados.numero, dados.complemento, dados.bairro, dados.cep]
    );
    await client.query('COMMIT');
    res.status(201).json(await getPacienteByIdInternal(result.rows[0].id_paciente));
  } catch (error) {
    await client.query('ROLLBACK');
    responderErroBanco(res, error, 'cadastrar');
  } finally {
    client.release();
  }
};

// PUT /api/pacientes/:id
const updatePaciente = async (req, res) => {
  const { dados, erro } = lerPaciente(req.body);
  if (erro) return res.status(400).json({ error: erro });

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await garantirCep(client, dados);
    const result = await client.query(
      `UPDATE paciente
          SET cpf = $1, nome = $2, data_nascimento = $3, telefone = $4, email = $5,
              logradouro = $6, numero = $7, complemento = $8, bairro = $9, cep = $10
        WHERE id_paciente = $11`,
      [dados.cpf, dados.nome, dados.data_nascimento, dados.telefone, dados.email,
       dados.logradouro, dados.numero, dados.complemento, dados.bairro, dados.cep, req.params.id]
    );
    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Paciente não encontrado' });
    }
    await client.query('COMMIT');
    res.json(await getPacienteByIdInternal(req.params.id));
  } catch (error) {
    await client.query('ROLLBACK');
    responderErroBanco(res, error, 'atualizar');
  } finally {
    client.release();
  }
};

// DELETE /api/pacientes/:id
// Vínculos com responsáveis saem em cascata. Pacientes com consultas ou
// carteirinha são protegidos pelas FKs fk_consulta_paciente e
// fk_carteirinha_paciente (ON DELETE RESTRICT no 01_esquema.sql).
const deletePaciente = async (req, res) => {
  try {
    const result = await db.query('DELETE FROM paciente WHERE id_paciente = $1', [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Paciente não encontrado' });
    res.status(204).send();
  } catch (error) {
    responderErroBanco(res, error, 'excluir');
  }
};

// GET /api/ceps/:cep  -> usado pelo front para preencher cidade e UF
const getCep = async (req, res) => {
  try {
    const result = await db.query('SELECT cep, cidade, uf FROM cep WHERE cep = $1', [soDigitos(req.params.cep)]);
    if (!result.rows.length) return res.status(404).json({ error: 'CEP não cadastrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar CEP:', error.message);
    res.status(500).json({ error: 'Falha ao buscar CEP' });
  }
};

module.exports = {
  getAllPacientes,
  getPacienteById,
  createPaciente,
  updatePaciente,
  deletePaciente,
  getCep,
};
