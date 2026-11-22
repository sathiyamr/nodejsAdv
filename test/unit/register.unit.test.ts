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

describe("Test the register funcationality", () => {
  // Arrange
  const endPoint = "/api/users/register"
  const registerPayload = {
    name: "Sathiya",
    email: "Sathiya@gmail.com",
    password: "1234567",
  }

  it("should register the user", async () => {
    // Mockings

    userModalMock.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(mockUser)
    userModalMock.create.mockResolvedValue(mockUser)

    roleModalMock.findOne.mockResolvedValue(mockRole)

    profilePictureModalMock.findOne.mockReturnValue({
      select: vi.fn().mockResolvedValue({
        filename: "sathiya.jpg",
      }),
    })

    // ACT
    const res = await request(app).post(endPoint).send(registerPayload)

    //Assert
    expect(res.status).toBe(201)
    expect(res.body.name).toBe("Sathiya")
    expect(res.body._id).toBeDefined()

    const res2 = await request(app).post(endPoint).send(registerPayload)
    expect(res2.status).toBe(400)

    expect(userModalMock.findOne).toHaveBeenCalledTimes(2)
    expect(userModalMock.create).toHaveBeenCalledTimes(1)
  })

  it("should return 400 for invalid email ID", async () => {
    // userModalMock.findOne.mockResolvedValueOnce(null)

    const res = await request(app).post(endPoint).send({
      name: "Sathiya",
      email: "Sathiya",
      password: "1234567",
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe("email: Invalid email address")
  })

  it("should return 400 for invalid password", async () => {
    // userModalMock.findOne.mockResolvedValueOnce(null)

    const res = await request(app).post(endPoint).send({
      name: "Sathiya",
      email: "Sathiya@gmail.com",
      password: "123",
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe("password: Password must be at least 6 characters")
  })

  it("should not set accessToken and refreshToken cookie on successfull registrtion ", async () => {
    const res = await request(app).post(endPoint).send({
      name: "Sathiya-1",
      email: "Sathiya-1@gmail.com",
      password: "123456",
    })
    expect(res.status).toBe(201)
    expect(res.headers["set-cookie"]).toBeUndefined()
    console.log(res.headers)
    const cookies = Array.isArray(res.headers["set-cookie"]) ? res.headers["set-cookie"] : []
    expect(cookies.some((cookie: string) => cookie.startsWith("accessToken="))).toBe(false)
    expect(cookies.some((cookie: string) => cookie.startsWith("refreshToken="))).toBe(false)
  })
})
