import { expect, it, describe, beforeAll } from "vitest"
import request from "supertest"
import app from "../../src/app.ts"

// Arrange
const endPoint = "/api/users/login"
const loginPayload = {
  email: "Sathiya@gmail.com",
  password: "1234567",
}

const registerEndPoint = "/api/users/register"
const registerPayload = {
  name: "Sathiya",
  email: "Sathiya@gmail.com",
  password: "1234567",
}

describe("Test the login functionality", () => {
  it("should return 401 for unregistered user", async () => {
    // ACT
    const res = await request(app).post(endPoint).send(loginPayload)

    // ASSERT
    expect(res.status).toBe(401)
    expect(res.body.message).toBe("Invalid email or password")
  })

  it("should register and login user successfully", async () => {
    // SET UP - Register a user first

    const registerResp = await request(app).post(registerEndPoint).send(registerPayload)

    expect(registerResp.status).toBe(201)

    // ACT
    const res = await request(app).post(endPoint).send(loginPayload)

    // ASSERT
    expect(res.status).toBe(200)

    expect(res.body.email).toBe("Sathiya@gmail.com")
    expect(res.headers["set-cookie"]).toBeDefined()
    const cookies = Array.isArray(res.headers["set-cookie"]) ? res.headers["set-cookie"] : []
    expect(cookies.some((cookie: string) => cookie.startsWith("accessToken="))).toBe(true)
    expect(cookies.some((cookie: string) => cookie.startsWith("refreshToken="))).toBe(true)
  })
})
