import express, { type Express } from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import dotenv from "dotenv"

import { errorHandler, notFound } from "./middleware/errorMiddleware.ts"
import userRoutes from "./routes/userRoutes.ts"
import todoRoutes from "./routes/todoRoutes.ts"
import profileRoutes from "./routes/profileRoutes.ts"
import { UPLOADS_DIR } from "./config/uploadPaths.ts"
import keyStoreRoutes from "./routes/keyStoreRoutes.ts"
import SwaggerRoutes from "./swagger.ts"

dotenv.config()

console.log("🔥 Inside src/app.ts -> process.env.NODE_ENV is:", process.env.NODE_ENV)

const app: Express = express()

app.use(
  cors({
    origin: process.env.CORS_URL ?? "http://localhost:3000",
    credentials: true,
  }),
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use("/uploads", express.static(UPLOADS_DIR))

app.get("/", (_req, res) => {
  res.json({ message: "API is running" })
})

app.use("/api/users", userRoutes)
app.use("/api/todos", todoRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api/keystore", keyStoreRoutes)

app.use("/api-doc", SwaggerRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
