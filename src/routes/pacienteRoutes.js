const express = require('express');
const {
  getAllPacientes,
  getPacienteById,
  createPaciente,
  updatePaciente,
  deletePaciente
} = require('../controllers/pacienteController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Pacientes
 *   description: Patient management endpoints
 */

/**
 * @swagger
 * /api/pacientes:
 *   get:
 *     summary: Lista pacientes (paginada, com busca)
 *     description: Busca por nome (palavras na ordem, sem diferenciar maiúsculas) ou pelo início do CPF. Devolve 50 por página por padrão.
 *     tags: [Pacientes]
 *     parameters:
 *       - in: query
 *         name: busca
 *         schema: { type: string, example: "helena brandão" }
 *       - in: query
 *         name: pagina
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limite
 *         schema: { type: integer, example: 50, maximum: 200 }
 *     responses:
 *       200:
 *         description: Página de pacientes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total: { type: integer, example: 20000 }
 *                 pagina: { type: integer, example: 1 }
 *                 limite: { type: integer, example: 50 }
 *                 pacientes:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Paciente'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// GET /api/pacientes - List all patients
router.get('/', getAllPacientes);

/**
 * @swagger
 * /api/pacientes/{id}:
 *   get:
 *     summary: Get patient by ID
 *     description: Retrieve a specific patient by their ID
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Patient ID
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Patient retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paciente'
 *       404:
 *         description: Patient not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// GET /api/pacientes/:id - Get patient by ID
router.get('/:id', getPacienteById);

/**
 * @swagger
 * /api/pacientes:
 *   post:
 *     summary: Create a new patient
 *     description: Create a new patient with personal information and optional health insurance
 *     tags: [Pacientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PacienteInput'
 *           example:
 *             nome: "Otávio Lacerda"
 *             cpf: "455.565.676-78"
 *             data_nascimento: "1995-05-11"
 *             telefone: "(32) 99911-0041"
 *             email: "otavio.l@email.com"
 *             logradouro: "Rua Halfeld"
 *             numero: "820"
 *             bairro: "Centro"
 *             cep: "36010-000"
 *             cidade: "Juiz de Fora"
 *             uf: "MG"
 *     responses:
 *       201:
 *         description: Patient created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paciente'
 *       400:
 *         description: Bad request - Invalid input data or CPF already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// POST /api/pacientes - Create new patient
router.post('/', createPaciente);

/**
 * @swagger
 * /api/pacientes/{id}:
 *   put:
 *     summary: Update an existing patient
 *     description: Update patient information by ID
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Patient ID
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PacienteInput'
 *           example:
 *             nome: "Otávio Lacerda"
 *             cpf: "455.565.676-78"
 *             data_nascimento: "1995-05-11"
 *             telefone: "(32) 99911-0041"
 *             email: "otavio.l@email.com"
 *             logradouro: "Rua Halfeld"
 *             numero: "820"
 *             bairro: "Centro"
 *             cep: "36010-000"
 *             cidade: "Juiz de Fora"
 *             uf: "MG"
 *     responses:
 *       200:
 *         description: Patient updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paciente'
 *       400:
 *         description: Bad request - Invalid input data or CPF already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Patient not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// PUT /api/pacientes/:id - Update patient
router.put('/:id', updatePaciente);

/**
 * @swagger
 * /api/pacientes/{id}:
 *   delete:
 *     summary: Delete a patient
 *     description: Delete a patient by ID. Pacientes com consultas registradas não podem ser excluídos.
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Patient ID
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       204:
 *         description: Patient deleted successfully
 *       400:
 *         description: Bad request - Cannot delete patient with existing consultations
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Patient not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// DELETE /api/pacientes/:id - Delete patient
router.delete('/:id', deletePaciente);

module.exports = router;
