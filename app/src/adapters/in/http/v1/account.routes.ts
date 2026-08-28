import { Router } from 'express';
import type { AccountController } from './AccountController';

export function accountV1Routes(accountController: AccountController) {
  const router = Router();

  /**
   * @openapi
   * /v1/accounts:
   *   post:
   *     summary: Create a new account
   *     tags: [Accounts]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [customerId, branch]
   *             properties:
   *               customerId:
   *                 type: string
   *                 format: uuid
   *               branch:
   *                 type: string
   *                 pattern: '^\d{4}$'
   *                 example: '0001'
   *     responses:
   *       201:
   *         description: Account created
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Account'
   *       400:
   *         description: Validation failed
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationError'
   */
  router.post('/', (req, res) => accountController.create(req, res));

  /**
   * @openapi
   * /v1/accounts:
   *   get:
   *     summary: List accounts
   *     tags: [Accounts]
   *     parameters:
   *       - in: query
   *         name: customerId
   *         schema:
   *           type: string
   *           format: uuid
   *       - in: query
   *         name: branch
   *         schema:
   *           type: string
   *           pattern: '^\d{4}$'
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *           default: 20
   *     responses:
   *       200:
   *         description: List of accounts
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Account'
   *       400:
   *         description: Validation failed
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationError'
   */
  router.get('/', (req, res) => accountController.getAll(req, res));

  /**
   * @openapi
   * /v1/accounts/{id}:
   *   get:
   *     summary: Get an account by id
   *     tags: [Accounts]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *     responses:
   *       200:
   *         description: Account found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Account'
   *       400:
   *         description: Invalid id (not a UUID)
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationError'
   *       404:
   *         description: Account not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   */
  router.get('/:id', (req, res) => accountController.getById(req, res));

  // Not implemented — always returns 405
  router.post('/:id', (req, res) => accountController.update(req, res));

  /**
   * @openapi
   * /v1/accounts/{id}:
   *   delete:
   *     summary: Close an account
   *     tags: [Accounts]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *     responses:
   *       200:
   *         description: Account closed
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Account'
   *       400:
   *         description: Invalid id (not a UUID)
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationError'
   *       404:
   *         description: Account not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       422:
   *         description: Account is already closed
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   */
  router.delete('/:id', (req, res) => accountController.delete(req, res));

  return router;
}
