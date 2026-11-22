import { z } from "zod"
import { ROLES } from "./RoleModel.ts"

export const userRegisterSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  type: z.enum([ROLES.USER, ROLES.ADMIN]).default(ROLES.USER), // 👈 Allow type and default to User
})

export const userLoginSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
})
