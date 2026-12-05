import { createClient } from "redis"
import { redis } from "../config.ts"
import Logger from "../core/Logger.ts"

const STARTUP_CONNECT_TIMEOUT_MS = 5000
const MAX_RECONNECT_DELAY_MS = 10_000

const reconnectStrategy = (retries: number) => {
  const delay = Math.min(retries * 500, MAX_RECONNECT_DELAY_MS)
  Logger.warn(`Redis: Retry attempt ${retries + 1} in ${delay}ms`)
  return delay
}

const client = createClient(
  redis.url
    ? {
        url: redis.url,
        disableOfflineQueue: true,
        socket: {
          connectTimeout: STARTUP_CONNECT_TIMEOUT_MS,
          reconnectStrategy,
        },
      }
    : {
        ...(redis.username ? { username: redis.username } : {}),
        ...(redis.password ? { password: redis.password } : {}),
        disableOfflineQueue: true,
        socket: {
          host: redis.host,
          port: redis.port,
          ...(redis.tls ? { tls: true as const } : {}),
          connectTimeout: STARTUP_CONNECT_TIMEOUT_MS,
          reconnectStrategy,
        },
      },
)

client.on("connect", () => Logger.info("Redis: Connected"))
client.on("ready", () => Logger.info("Redis: Ready"))
client.on("end", () => Logger.info("Redis: Disconnected"))
client.on("reconnecting", () => Logger.warn("Redis: Reconnecting"))
client.on("error", (e) => Logger.error("Redis: Error", e))

let pendingConnect: Promise<typeof client> | null = null

export async function connectRedis() {
  if (client.isReady) {
    return client
  }

  if (!pendingConnect && !client.isOpen) {
    pendingConnect = client.connect().finally(() => {
      pendingConnect = null
    })

    pendingConnect.catch(() => {
      // Connection errors are emitted on the "error" listener; avoid unhandled rejection on timeout/close
    })
  }

  if (pendingConnect) {
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([
        pendingConnect,
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(
              new Error(`Redis initial connection timed out after ${STARTUP_CONNECT_TIMEOUT_MS}ms`),
            )
          }, STARTUP_CONNECT_TIMEOUT_MS)
        }),
      ])
    } finally {
      clearTimeout(timeoutId)
    }
  }

  return client
}

export async function disconnectRedis() {
  if (client.isOpen) {
    await client.close()
  }
}

export default client
