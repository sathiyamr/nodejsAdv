import express, { type Request, type Response, type Router } from "express"
import swaggerJSDoc from "swagger-jsdoc"
import path from "node:path"
import { fileURLToPath } from "node:url"
import swaggerUi from "swagger-ui-express"

const currentDir = path.dirname(fileURLToPath(import.meta.url))

const router: Router = express.Router()

const options: swaggerJSDoc.Options = {
  swaggerDefinition: {
    openapi: "3.0.0",
    info: {
      title: "NodeJs Adv",
      version: "1.0.0",
      description: "NodeJs Adv application for the TODO App",
    },
    tags: [
      {
        name: "todos",
        description: "Todo End Points",
      },
      {
        name: "users",
        description: "User End Points ",
      },
    ],
    servers: [
      {
        url: `/`,
        description: "Current server (auto-matches Dev / Test / Prod origin)",
      },
    ],
    components: {
      securitySchemes: {
        Bearer: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "JWT key authorization for API",
        },
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "x-api-key",
          description: "API key authorization for API",
        },
      },
    },
  },
  apis: [
    path.join(currentDir, "routes/*.{ts,js}").replace(/\\/g, "/"),
    path.join(currentDir, "models/*.{ts,js}").replace(/\\/g, "/"),
  ],
}

// Build the OpenAPI specification object from the options and route JSDoc comments
const swaggerSpec = swaggerJSDoc(options)

// Optional model-validation helper (attaches a validateModel method onto swaggerSpec).
// Not needed here because:
// 1. swagger-model-validator is not installed in package.json
// 2. This project uses ES Modules ("type": "module"), so require() is not supported
// 3. Request validation is already handled with zod
// require("swagger-model-validator")(swaggerSpec)

router.get("/json", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "application/json")
  res.send(swaggerSpec)
})

// Serve Swagger UI static assets and render the interactive API docs from swaggerSpec
router.use("/", swaggerUi.serve, swaggerUi.setup(swaggerSpec))

export default router
