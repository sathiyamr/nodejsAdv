import asyncHandler from "express-async-handler"
import type { RequestHandler } from "express"
import Todo from "../models/TodoModel.ts"
import type { AuthRequest } from "../types/request.ts"
import { BadRequestError, NotFoundError, UnauthorizedError } from "../core/CustomErrorHandler.ts"
import { getUserTodos, invalidateUserTodos, saveUserTodos } from "../cache/todoCache.ts"

const createTodo: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const { title, description } = req.body
  console.log(req.user)

  if (!title || !description) {
    throw new BadRequestError("Title and Description are required")
  }
  await Todo.create({ user: req.user!._id, title, description })
  await invalidateUserTodos(req.user!._id.toString())

  res.status(201).json({ title, description })
})

const getTodos: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  // `!` tells TypeScript that authentication middleware has already set `req.user`.
  const user = req.user!
  const cachedToDoList = await getUserTodos(user._id.toString())
  if (cachedToDoList) {
    console.log("todo from the cache")
    res.json(cachedToDoList)
  } else {
    const todos = await Todo.find({
      user: user,
    })
    await saveUserTodos(user._id.toString(), todos)
    res.json(todos)
  }
})

const editTodo: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const { title, description, status } = req.body

  const user = req.user!

  const todo = await Todo.findById(req.params.id)

  if (!todo) {
    throw new NotFoundError("Todo not found")
  }

  if (todo.user.toString() !== user._id.toString()) {
    throw new UnauthorizedError("Not authorized to update this todo")
  }

  if (title !== undefined) todo.title = title
  if (description !== undefined) todo.description = description
  if (status !== undefined) todo.status = status

  const updatedTodo = await todo.save()
  await invalidateUserTodos(user!._id.toString())

  res.json(updatedTodo)
})

const deleteTodo: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const user = req.user!
  const todo = await Todo.findById(req.params.id)

  if (!todo) {
    throw new NotFoundError("Todo not found")
  }

  if (todo.user.toString() !== user._id.toString()) {
    throw new UnauthorizedError("Not authorized to delete this todo")
  }

  await todo.deleteOne()
  await invalidateUserTodos(user._id.toString())

  res.json({ message: "Todo removed" })
})

export { createTodo, getTodos, editTodo, deleteTodo }
