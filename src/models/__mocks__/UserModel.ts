import { vi, type Mock } from "vitest"
import mongoose from "mongoose"

export const DOCUMENT_NAME = "User"
export const COLLECTION_NAME = "users"

export interface MockUserType {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  roles: mongoose.Types.ObjectId[]
  isAdmin: boolean
  matchPassword: Mock
}

export const mockUser: MockUserType = {
  _id: new mongoose.Types.ObjectId("673cf123456789abcdef0123"),
  name: "Sathiya",
  email: "Sathiya@gmail.com",
  roles: [new mongoose.Types.ObjectId("673cf999999999abcdef9999")],
  isAdmin: false,
  matchPassword: vi.fn().mockResolvedValue(true),
}

interface MockUserModel {
  findOne: Mock
  create: Mock
}

const User: MockUserModel = {
  findOne: vi.fn(),
  create: vi.fn(),
}

export default User
