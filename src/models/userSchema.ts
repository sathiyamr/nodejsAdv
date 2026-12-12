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

/**
 * @swagger
 * components:
 *   schemas:
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           example: John Doe
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *         password:
 *           type: string
 *           format: password
 *           minLength: 6
 *           example: secret123
 *         type:
 *           type: string
 *           enum:
 *             - User
 *             - Admin
 *           default: User
 *           example: User
 *     RegisterResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 6afbfcd4772a1c3b7e845d78
 *         name:
 *           type: string
 *           example: John Doe
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *         isAdmin:
 *           type: boolean
 *           example: false
 *         profilePicture:
 *           type: string
 *           nullable: true
 *           example: null
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *         password:
 *           type: string
 *           format: password
 *           minLength: 6
 *           example: secret123
 *     LoginResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 6afbfcd4772a1c3b7e845d78
 *         name:
 *           type: string
 *           example: John Doe
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *         isAdmin:
 *           type: boolean
 *           example: false
 *         profilePicture:
 *           type: string
 *           nullable: true
 *           example: null
 *     RefreshTokenRequest:
 *       type: object
 *       properties:
 *         refreshToken:
 *           type: string
 *           description: Optional if the refreshToken HttpOnly cookie is already set
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *     RefreshTokenResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Tokens refreshed successfully
 *         accessToken:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         refreshToken:
 *           type: string
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 */
