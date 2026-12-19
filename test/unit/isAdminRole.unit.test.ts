import express from "express"
import request from "supertest"
import { describe, expect, it } from "vitest"
import RoleModel, { ROLES } from "../../src/models/RoleModel.ts"
import User from "../../src/models/UserModel.ts"
import { loginUser, registerUser } from "../../src/controllers/userController.ts"

function createUserTestApp() {
  const app = express()
  app.use(express.json())
  app.post("/register", registerUser)
  app.post("/login", loginUser)
  return app
}

describe("User isAdmin schema & responses", () => {
  it("persists isAdmin: true in MongoDB and returns it for Admin", async () => {
    await RoleModel.create({ code: ROLES.ADMIN, status: true })
    const app = createUserTestApp()

    const registerRes = await request(app).post("/register").send({
      name: "Admin User",
      email: "admin-role@example.com",
      password: "password123",
      type: ROLES.ADMIN,
    })

    expect(registerRes.status).toBe(201)
    expect(registerRes.body.isAdmin).toBe(true)

    const saved = await User.findById(registerRes.body._id).lean()
    expect(saved?.isAdmin).toBe(true)

    const loginRes = await request(app).post("/login").send({
      email: "admin-role@example.com",
      password: "password123",
    })

    expect(loginRes.status).toBe(200)
    expect(loginRes.body.isAdmin).toBe(true)
  })

  it("persists isAdmin: false in MongoDB and returns it for regular User", async () => {
    const app = createUserTestApp()

    const registerRes = await request(app).post("/register").send({
      name: "Normal User",
      email: "normal-role@example.com",
      password: "password123",
      type: ROLES.USER,
    })

    expect(registerRes.status).toBe(201)
    expect(registerRes.body.isAdmin).toBe(false)

    const saved = await User.findById(registerRes.body._id).lean()
    expect(saved?.isAdmin).toBe(false)

    const loginRes = await request(app).post("/login").send({
      email: "normal-role@example.com",
      password: "password123",
    })

    expect(loginRes.status).toBe(200)
    expect(loginRes.body.isAdmin).toBe(false)
  })
})
