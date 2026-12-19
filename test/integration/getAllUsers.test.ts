import { describe, expect, it } from "vitest"
import request from "supertest"
import app from "../../src/app.ts"
import { Permission } from "../../src/models/ApiKeyModel.ts"
import RoleModel, { ROLES } from "../../src/models/RoleModel.ts"
import { seedApiKey } from "../../src/database/seedApiKey.ts"

function extractCookieToken(setCookieHeader: string[] | string | undefined, name: string): string {
  const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : setCookieHeader ? [setCookieHeader] : []
  const matched = cookies.find((c) => c.startsWith(`${name}=`))
  return matched ? matched.slice(name.length + 1).split(";")[0] ?? "" : ""
}

async function registerAndGetAccessToken(payload: {
  name: string
  email: string
  password: string
  type: ROLES
}): Promise<string> {
  const registerRes = await request(app).post("/api/users/register").send(payload)
  expect(registerRes.status).toBe(201)

  const loginRes = await request(app).post("/api/users/login").send({
    email: payload.email,
    password: payload.password,
  })
  expect(loginRes.status).toBe(200)

  const accessToken = extractCookieToken(loginRes.headers["set-cookie"], "accessToken")
  expect(accessToken).not.toBe("")
  return accessToken
}

describe("GET /api/users/all", () => {
  it("requires an API key with ALL permission, Bearer auth, and Admin role", async () => {
    await RoleModel.create({ code: ROLES.ADMIN, status: true })

    const generalApiKey = await seedApiKey({ permission: [Permission.GENERAL] })
    const allApiKey = await seedApiKey({ permission: [Permission.ALL] })

    const userToken = await registerAndGetAccessToken({
      name: "Regular User",
      email: "user-all@example.com",
      password: "password123",
      type: ROLES.USER,
    })

    const adminToken = await registerAndGetAccessToken({
      name: "Admin User",
      email: "admin-all@example.com",
      password: "password123",
      type: ROLES.ADMIN,
    })

    // 1. Missing x-api-key
    const noKeyRes = await request(app).get("/api/users/all")
    expect(noKeyRes.status).toBe(400)

    // 2. API key without ALL permission (GENERAL only)
    const generalKeyRes = await request(app)
      .get("/api/users/all")
      .set("x-api-key", generalApiKey.key)
      .set("Authorization", `Bearer ${adminToken}`)
    expect(generalKeyRes.status).toBe(403)

    // 3. Valid ALL key, missing Bearer token
    const noAuthRes = await request(app)
      .get("/api/users/all")
      .set("x-api-key", allApiKey.key)
    expect(noAuthRes.status).toBe(400)

    // 4. Valid ALL key + logged in as non-Admin User -> 403 Permission Denied
    const nonAdminRes = await request(app)
      .get("/api/users/all")
      .set("x-api-key", allApiKey.key)
      .set("Authorization", `Bearer ${userToken}`)
    expect(nonAdminRes.status).toBe(403)

    // 5. Valid ALL key + logged in as Admin -> 200 with users (no passwords)
    const adminRes = await request(app)
      .get("/api/users/all")
      .set("x-api-key", allApiKey.key)
      .set("Authorization", `Bearer ${adminToken}`)
    expect(adminRes.status).toBe(200)
    expect(adminRes.body).toHaveLength(2)
    expect(adminRes.body.every((u: Record<string, unknown>) => !("password" in u))).toBe(true)
    expect(adminRes.body.map((u: { email: string }) => u.email).sort()).toEqual([
      "admin-all@example.com",
      "user-all@example.com",
    ])
  })
})
