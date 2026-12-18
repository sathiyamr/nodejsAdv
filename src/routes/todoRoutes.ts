import express, { type Router } from "express"
import { createTodo, getTodos, editTodo, deleteTodo } from "../controllers/todoController.ts"
import { validate, ValidationSource } from "../helpers/validators.ts"
import { createTodoSchema, editTodoSchema, todoParamsSchema } from "../models/todoSchema.ts"
import upload from "../middleware/uploadMiddleware.ts"
import apiKeyAuth from "../auth/apiKey.ts"
import { permissionVaidation } from "../helpers/permissionValidation.ts"
import { Permission } from "../models/ApiKeyModel.ts"
import authentication from "../auth/authentication.ts"
import role from "../helpers/role.ts"
import { ROLES } from "../models/RoleModel.ts"
import authorization from "../auth/authorization.ts"

const router: Router = express.Router()
console.log("------")

router.use(apiKeyAuth)
router.use(permissionVaidation(Permission.GENERAL))
router.use(authentication)

/**
 * @swagger
 * /api/todos:
 *   post:
 *     tags:
 *       - todos
 *     summary: Create a new todo
 *     security:
 *       - ApiKeyAuth: []
 *         Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Todo'
 *     responses:
 *       201:
 *         description: Todo Created Successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 *       400:
 *         description: Invalid or Bad Request
 *       401:
 *         description: Not Authorized
 *       500:
 *         description: Internal Server Error
 *   get:
 *     tags:
 *       - todos
 *     summary: Get all todos for the authenticated user
 *     security:
 *       - ApiKeyAuth: []
 *         Bearer: []
 *     responses:
 *       200:
 *         description: List of user todos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/TodoResponse'
 *       401:
 *         description: Not Authorized
 *       403:
 *         description: Forbidden (missing required role)
 *       500:
 *         description: Internal Server Error
 */

router
  .route("/")
  .post(upload.none(), validate(createTodoSchema, ValidationSource.BODY), createTodo)
  .get(role(ROLES.USER), authorization, getTodos)

/**
 * @swagger
 * /api/todos/{id}:
 *   put:
 *     tags:
 *       - todos
 *     summary: Update an existing todo by ID
 *     security:
 *       - ApiKeyAuth: []
 *         Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the todo
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *           example: 6afbfcd4772a1c3b7e845d78
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EditTodo'
 *     responses:
 *       200:
 *         description: Todo Updated Successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TodoResponse'
 *       400:
 *         description: Invalid todo ID or request body
 *       401:
 *         description: Not Authorized
 *       404:
 *         description: Todo not found
 *       500:
 *         description: Internal Server Error
 *   delete:
 *     tags:
 *       - todos
 *     summary: Delete a todo by ID
 *     security:
 *       - ApiKeyAuth: []
 *         Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the todo
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *           example: 6afbfcd4772a1c3b7e845d78
 *     responses:
 *       200:
 *         description: Todo Removed Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Todo removed
 *       400:
 *         description: Invalid todo ID
 *       401:
 *         description: Not Authorized
 *       404:
 *         description: Todo not found
 *       500:
 *         description: Internal Server Error
 */

router
  .route("/:id")
  .put(
    upload.none(),
    validate(todoParamsSchema, ValidationSource.PARAMS),
    validate(editTodoSchema, ValidationSource.BODY),
    editTodo,
  )
  .delete(validate(todoParamsSchema, ValidationSource.PARAMS), deleteTodo)

export default router

// Note: `protect` (src/middleware/authMiddleware.ts) was removed from POST, PUT, and DELETE
// because `router.use(authentication)` above already validates the `Authorization: Bearer`
// header and populates `req.user`. `protect` only reads the legacy `req.cookies.jwt` cookie,
// which caused 401 ("Not authorized, no token") on header-authenticated requests.
