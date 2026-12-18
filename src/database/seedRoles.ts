import path from "node:path"
import { fileURLToPath } from "node:url"
import dotenv from "dotenv"
import mongoose from "mongoose"
import Logger from "../core/Logger.ts"
import RoleModel, { ROLES, type RoleDoc } from "../models/RoleModel.ts"
import { connectDB } from "./index.ts"

dotenv.config()

export interface SeedRolesOptions {
  roles?: ROLES[]
  status?: boolean
}

export interface SeedRoleEntry {
  role: RoleDoc
  created: boolean
}

/**
 * Seeds default application roles (User and Admin) into MongoDB idempotently.
 * Existing roles with the same code are returned without creating duplicates.
 */
export async function seedRoles(options: SeedRolesOptions = {}): Promise<SeedRoleEntry[]> {
  const targetRoles = options.roles ?? [ROLES.USER, ROLES.ADMIN]
  const status = options.status ?? true
  const results: SeedRoleEntry[] = []

  for (const code of targetRoles) {
    const existingRole = await RoleModel.findOne({ code })
    if (existingRole) {
      Logger.info(`[Seed] Role already exists: ${existingRole.code}`)
      results.push({ role: existingRole, created: false })
      continue
    }

    const createdRole = await RoleModel.create({ code, status })
    Logger.info(`[Seed] Role created successfully: ${createdRole.code}`)
    results.push({ role: createdRole, created: true })
  }

  return results
}

const currentFilePath = fileURLToPath(import.meta.url)
const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFilePath)

if (isDirectExecution) {
  ;(async () => {
    try {
      await connectDB()
      const seededRoles = await seedRoles()

      console.log("\n========================================")
      console.log("   Roles Seeded Successfully")
      console.log("========================================")
      for (const { role, created } of seededRoles) {
        console.log(
          `Role: ${role.code.padEnd(8)} | Status: ${role.status ? "Active" : "Inactive"} | ${created ? "Created" : "Already existed"}`,
        )
      }
      console.log("========================================\n")

      await mongoose.disconnect()
      process.exit(0)
    } catch (error) {
      Logger.error("[Seed] Error seeding roles:", error)
      console.error("[Seed Error]", error)
      await mongoose.disconnect()
      process.exit(1)
    }
  })()
}
