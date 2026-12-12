import express, { type Router } from "express"
import {
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
} from "../controllers/userController.ts"
import { validate, ValidationSource } from "../helpers/validators.ts"
import { userLoginSchema, userRegisterSchema } from "../models/userSchema.ts"
import upload from "../middleware/uploadMiddleware.ts"

const router: Router = express.Router()

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     tags:
 *       - users
 *     summary: Log in a user
 *     description: >
 *       Authenticates a user with email and password, creates a KeyStore entry,
 *       and sets `accessToken` and `refreshToken` HttpOnly cookies.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: User authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Invalid email or password validation error
 *       401:
 *         description: Invalid email or password
 *       500:
 *         description: Internal Server Error
 */
router
  .route("/login")
  .post(upload.none(), validate(userLoginSchema, ValidationSource.BODY), loginUser)
/**
 * @swagger
 * /api/users/register:
 *   post:
 *     tags:
 *       - users
 *     summary: Register a new user
 *     description: >
 *       Creates a new user account with the specified role (`User` or `Admin`, defaulting to `User`).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegisterResponse'
 *       400:
 *         description: Validation error, user already exists, role does not exist, or invalid credentials
 *       500:
 *         description: Internal Server Error
 */
router
  .route("/register")
  .post(upload.none(), validate(userRegisterSchema, ValidationSource.BODY), registerUser)
router.route("/logout").get(logoutUser)

/**
 * @swagger
 * /api/users/refresh:
 *   post:
 *     tags:
 *       - users
 *     summary: Refresh access and refresh tokens
 *     description: >
 *       Rotates the KeyStore token pair and issues a new accessToken and refreshToken
 *       (both in HttpOnly cookies and in the JSON response). Reads the refresh token
 *       from the `refreshToken` cookie or from the request body.
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: Tokens refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RefreshTokenResponse'
 *       400:
 *         description: Refresh token is required or invalid token data
 *       401:
 *         description: Invalid/expired refresh token, user not registered, or KeyStore not authorized
 *       500:
 *         description: Internal Server Error
 */
router.route("/refresh").post(refreshAccessToken)
export default router
