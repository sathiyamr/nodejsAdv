import { vi, type Mock } from "vitest"
import mongoose from "mongoose"

export const DOCUMENT_NAME = "Role"
export const COLLECTION_NAME = "roles"

export const mockRole = {
  _id: new mongoose.Types.ObjectId("673cf123456789abcdef0123"),
}
export enum ROLES {
  USER = "User",
  ADMIN = "Admin",
}

interface MockRoleModel {
  findOne: Mock
  create: Mock
}

const Role: MockRoleModel = {
  findOne: vi.fn(),
  create: vi.fn(),
}

export default Role
