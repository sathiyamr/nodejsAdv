import { redisCache } from "../config.ts"
import type { TodoDoc } from "../models/TodoModel.ts"
import { getUserTodoKey } from "./keys.ts"
import { deleteKey, getJson, setJson } from "./query.ts"

export const saveUserTodos = async (userId: string, todos: TodoDoc[]) => {
  const key = getUserTodoKey(userId)
  await setJson(key, todos, redisCache.cacheInMs)
}

export const getUserTodos = async (userId: string): Promise<TodoDoc[] | null> => {
  const key = getUserTodoKey(userId)
  return await getJson<TodoDoc[]>(key)
}

export const invalidateUserTodos = async (userId: string) => {
  const key = getUserTodoKey(userId)
  await deleteKey(key)
}
