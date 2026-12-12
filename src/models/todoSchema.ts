import { z } from "zod"

const todoFields = {
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().min(1, { message: "Description is required" }),
}

/**
 * @swagger
 * components:
 *   schemas:
 *     Todo:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         title:
 *           type: string
 *           example: NodeJS Adv Concepts
 *         description:
 *           type: string
 *           example: Full Stack Developer
 *     EditTodo:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         title:
 *           type: string
 *           example: NodeJS Adv Concepts Updated
 *         description:
 *           type: string
 *           example: Updated description
 *         status:
 *           type: string
 *           enum:
 *             - not-started
 *             - in-progress
 *             - done
 *           example: in-progress
 *     TodoResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 6afbfcd4772a1c3b7e845d78
 *         user:
 *           type: string
 *           example: 6afbfcd4772a1c3b7e845d70
 *         title:
 *           type: string
 *           example: NodeJS Adv Concepts
 *         description:
 *           type: string
 *           example: Full Stack Developer
 *         status:
 *           type: string
 *           enum:
 *             - NOT_STARTED
 *             - IN_PROGRESS
 *             - DONE
 *           example: NOT_STARTED
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
export const createTodoSchema = z.object(todoFields)

export const editTodoSchema = z
  .object({
    ...todoFields,
    status: z.enum(["NOT_STARTED", "IN_PROGRESS", "DONE"], {
      message: "Invalid status",
    }),
  })
  .partial()
  .refine((todo) => Object.keys(todo).length > 0, {
    message: "At least one field must be provided",
  })

export const todoParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, { message: "Invalid todo id" }),
})
