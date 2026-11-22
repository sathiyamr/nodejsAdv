import { expect, test, it, describe, vi, afterEach } from "vitest"
import request from "supertest"
import app from "../../src/app.ts"
import userModalMock, { mockUser } from "../../src/models/__mocks__/UserModel.ts"
import roleModalMock, { mockRole } from "../../src/models/__mocks__/RoleModel.ts"
import profilePictureModalMock, {
  PROFILE_PICTURE_MOCK,
} from "../../src/models/__mocks__/ProfilePictureModel.ts"

vi.mock("../../src/models/UserModel.ts")
vi.mock("../../src/models/RoleModel.ts")
vi.mock("../../src/models/ProfilePictureModel.ts")

afterEach(() => {
  vi.clearAllMocks()
})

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

afterEach(() => {
  vi.clearAllMocks()
})

describe("Test the login functionality", () => {
  it("should return 401 for unregistered user", async () => {
    userModalMock.findOne.mockResolvedValueOnce(null)

    // ACT
    const res = await request(app).post(endPoint).send(loginPayload)

    // ASSERT
    expect(res.status).toBe(401)
    expect(res.body.message).toBe("Invalid email or password")
  })

  it("should register and login user successfully", async () => {
    // SET UP - Register a user first
    userModalMock.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(mockUser)
    userModalMock.create.mockResolvedValue(mockUser)
    roleModalMock.findOne.mockResolvedValue(mockRole)

    const registerResp = await request(app).post(registerEndPoint).send(registerPayload)

    expect(registerResp.status).toBe(201)

    // userModalMock.findOne.mockResolvedValueOnce(mockUser)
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
