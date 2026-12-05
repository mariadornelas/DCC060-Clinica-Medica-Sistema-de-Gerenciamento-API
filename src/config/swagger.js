const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Medical Clinic Management System API',
      version: '1.0.0',
      description: 'A simple and straightforward API for managing a medical clinic',
      contact: {
        name: 'API Support',
        email: 'support@clinica-medica.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server'
      }
    ],
    components: {
      schemas: {
        Paciente: {
          type: 'object',
          properties: {
            id_paciente: { type: 'integer', example: 1 },
            nome: { type: 'string', example: 'Ana Souza' },
            cpf: { type: 'string', example: '111.222.333-44' },
            data_nascimento: { type: 'string', format: 'date', example: '1990-03-12' },
            idade: { type: 'integer', example: 36 },
            telefone: { type: 'string', example: '(32) 99911-0001' },
            email: { type: 'string', example: 'ana.souza@email.com', nullable: true },
            logradouro: { type: 'string', example: 'Rua Halfeld' },
            numero: { type: 'string', example: '100' },
            complemento: { type: 'string', example: 'Apto 302', nullable: true },
            bairro: { type: 'string', example: 'Centro' },
            cep: { type: 'string', example: '36010-000' },
            cidade: { type: 'string', example: 'Juiz de Fora' },
            uf: { type: 'string', example: 'MG' },
            convenio_nome: { type: 'string', example: 'Saúde Mais', nullable: true, description: 'Convênio da carteirinha válida hoje' },
            carteirinha_numero: { type: 'string', example: '0001-B', nullable: true },
            total_consultas: { type: 'integer', example: 150 }
          }
        },
        PacienteInput: {
          type: 'object',
          properties: {
            nome: { type: 'string', example: 'Ana Souza' },
            cpf: { type: 'string', example: '111.222.333-44', description: 'Com ou sem máscara' },
            data_nascimento: { type: 'string', format: 'date', example: '1990-03-12' },
            telefone: { type: 'string', example: '(32) 99911-0001' },
            email: { type: 'string', example: 'ana.souza@email.com' },
            logradouro: { type: 'string', example: 'Rua Halfeld' },
            numero: { type: 'string', example: '100' },
            complemento: { type: 'string', example: 'Apto 302' },
            bairro: { type: 'string', example: 'Centro' },
            cep: { type: 'string', example: '36010-000', description: 'Com ou sem máscara' },
            cidade: { type: 'string', example: 'Juiz de Fora', description: 'Usada só se o CEP ainda não estiver cadastrado' },
            uf: { type: 'string', example: 'MG' }
          },
          required: ['nome', 'cpf', 'data_nascimento', 'telefone', 'logradouro', 'numero', 'bairro', 'cep', 'cidade', 'uf']
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Patient not found'
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js', './src/server.js']
};

const specs = swaggerJSDoc(options);

module.exports = {
  specs,
  swaggerUi
};
