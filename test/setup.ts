import { beforeAll, beforeEach, afterAll, vi } from "vitest"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"
import RoleModel, { ROLES } from "../src/models/RoleModel"
import logger from "../src/core/Logger"

// Silence Winston logger during tests
logger.silent = true

// Mock console methods
// console.log = vi.fn()
// console.error = vi.fn()
// console.warn = vi.fn()
// console.trace = vi.fn()
// console.info = vi.fn()

let mongoServer: MongoMemoryServer
beforeAll(async () => {
  // 1. Start in-memory Mongo instance
  mongoServer = await MongoMemoryServer.create()
  const mongoUri = mongoServer.getUri()
  await mongoose.connect(mongoUri)

  // 2. seed the required User Role so registration succeeds
  await RoleModel.create({
    code: ROLES.USER,
    status: true,
  })
})

beforeEach(async () => {
  const collections = await mongoose.connection?.db?.collections()

  if (!collections) return
  for (let collection of collections) {
    await collection.deleteMany()
  }

  await RoleModel.create({
    code: ROLES.USER,
    status: true,
  })
})

afterAll(async () => {
  // 3. clean up and stop the server
  await mongoose.disconnect()
  await mongoServer.stop()
})
