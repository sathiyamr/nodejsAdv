import Logger from "../core/Logger.ts"
import cacheClient from "./index.ts"

export const setJson = async (key: string, value: unknown, expireMs?: number | undefined) => {
  if (!cacheClient.isReady) return
  try {
    const jsonString = JSON.stringify(value)
    if (jsonString === undefined) return
    if (expireMs && expireMs > 0) {
      await cacheClient.set(key, jsonString, {
        expiration: { type: "PX", value: expireMs },
      })
    } else {
      await cacheClient.set(key, jsonString)
    }
  } catch (error) {
    Logger.warn(`Redis: Failed to set key "${key}"`, error)
  }
}

export const getJson = async <T = unknown>(key: string): Promise<T | null> => {
  if (!cacheClient.isReady) return null
  try {
    const data = await cacheClient.get(key)
    if (!data) return null
    return JSON.parse(data) as T
  } catch (error) {
    Logger.warn(`Redis: Failed to get key "${key}"`, error)
    return null
  }
}

export const deleteKey = async (key: string | string[]) => {
  if (!cacheClient.isReady) return
  try {
    await cacheClient.del(key)
  } catch (error) {
    Logger.warn(`Redis: Failed to delete key "${key}"`, error)
  }
}
