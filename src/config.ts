import dotenv from "dotenv"
import { z } from "zod"

dotenv.config()

export const environment = process.env.NODE_ENV
export const port = process.env.PORT

export const db = {
  name: process.env.DB_NAME || "",
  host: process.env.DB_HOST || "",
  port: process.env.DB_PORT || "",
  user: process.env.DB_USER || "",
  password: process.env.DB_USER_PWD || "",
  authSource: process.env.DB_AUTH_SOURCE || "",
  minPoolSize: parseInt(process.env.DB_MIN_POOL_SIZE ?? "5"),
  maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE ?? "10"),
}

export const corsUrl = process.env.CORS_URL

export const tokenInfo = {
  accessTokenValidity: parseInt(process.env.ACCESS_TOKEN_VALIDITY_SECS ?? "120", 10),
  refreshTokenValidity: parseInt(process.env.REFRESH_TOKEN_VALIDITY_SECS ?? "86400", 10),
  issuer: process.env.TOKEN_ISSUER ?? "",
  audience: process.env.TOKEN_AUDIENCE ?? "",
  secret: process.env.TOKEN_SECRET ?? "",
  algorithm: process.env.TOKEN_ALGORITHM ?? "",
}

const emptyToUndefined = (val: string | undefined) => {
  const trimmed = val?.trim()
  return trimmed ? trimmed : undefined
}

const redisEnvSchema = z
  .object({
    REDIS_URL: z
      .string()
      .refine((v) => v.startsWith("redis://") || v.startsWith("rediss://"), {
        message: "REDIS_URL must start with redis:// or rediss://",
      })
      .optional(),
    REDIS_HOST: z.string().min(1).default("localhost"),
    REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
    REDIS_USERNAME: z.string().min(1).optional(),
    REDIS_PASSWORD: z.string().min(1).optional(),
    REDIS_TLS: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
  })
  .superRefine((data, ctx) => {
    if (environment === "production" && !data.REDIS_URL && !data.REDIS_PASSWORD) {
      ctx.addIssue({
        code: "custom",
        path: ["REDIS_PASSWORD"],
        message: "In production, set REDIS_URL or REDIS_PASSWORD",
      })
    }
  })

const parsedRedis = redisEnvSchema.parse({
  REDIS_URL: emptyToUndefined(process.env.REDIS_URL),
  REDIS_HOST: emptyToUndefined(process.env.REDIS_HOST),
  REDIS_PORT: emptyToUndefined(process.env.REDIS_PORT),
  REDIS_USERNAME: emptyToUndefined(process.env.REDIS_USERNAME),
  REDIS_PASSWORD: emptyToUndefined(process.env.REDIS_PASSWORD),
  REDIS_TLS: emptyToUndefined(process.env.REDIS_TLS)?.toLowerCase(),
})

export const redis = {
  url: parsedRedis.REDIS_URL,
  host: parsedRedis.REDIS_HOST,
  port: parsedRedis.REDIS_PORT,
  username: parsedRedis.REDIS_USERNAME,
  password: parsedRedis.REDIS_PASSWORD,
  tls: parsedRedis.REDIS_TLS,
}

export const redisCache = {
  cacheInMs: Number(process.env.REDIS_CACHE_MILLISECONDS) || 600000,
}
