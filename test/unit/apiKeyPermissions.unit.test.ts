import { describe, expect, it, vi } from "vitest"
import type { NextFunction, Response } from "express"
import ApiKeyModel, { Permission } from "../../src/models/ApiKeyModel.ts"
import { parseCliPermissionGroups, seedApiKeys } from "../../src/database/seedApiKey.ts"
import { permissionVaidation } from "../../src/helpers/permissionValidation.ts"
import type { ApiKeyRequest } from "../../src/types/request.ts"

describe("API key ALL permission & seeding", () => {
  it("parses CLI permission groups and rejects invalid values", () => {
    expect(parseCliPermissionGroups([])).toEqual([[Permission.GENERAL]])
    expect(parseCliPermissionGroups(["GENERAL", "ALL"])).toEqual([
      [Permission.GENERAL],
      [Permission.ALL],
    ])
    expect(parseCliPermissionGroups(["--permission=general,create"])).toEqual([
      [Permission.GENERAL, Permission.CREATE],
    ])
    expect(() => parseCliPermissionGroups(["UNKNOWN"])).toThrow(/Invalid permission/)
  })

  it("seeds two separate API key records for GENERAL and ALL permissions", async () => {
    const seeded = await seedApiKeys(parseCliPermissionGroups(["GENERAL", "ALL"]))

    expect(seeded).toHaveLength(2)
    expect(seeded[0]?.permission).toEqual([Permission.GENERAL])
    expect(seeded[1]?.permission).toEqual([Permission.ALL])
    expect(seeded[0]?.key).not.toBe(seeded[1]?.key)

    const allDocs = await ApiKeyModel.find({}).lean()
    expect(allDocs).toHaveLength(2)
  })

  it("allows Permission.ALL for routes requiring specific permissions", async () => {
    const req = {
      apiKey: {
        key: "test-key",
        version: 1,
        permission: [Permission.ALL],
        status: true,
      },
    } as unknown as ApiKeyRequest
    const res = {} as Response
    const next = vi.fn() as NextFunction

    await permissionVaidation(Permission.GENERAL)(req, res, next)
    await permissionVaidation(Permission.CREATE)(req, res, next)

    expect(next).toHaveBeenCalledTimes(2)
    expect(next).toHaveBeenNthCalledWith(1)
    expect(next).toHaveBeenNthCalledWith(2)
  })

  it("rejects Permission.GENERAL when Permission.CREATE is required", async () => {
    const req = {
      apiKey: {
        key: "test-key",
        version: 1,
        permission: [Permission.GENERAL],
        status: true,
      },
    } as unknown as ApiKeyRequest
    const res = {} as Response
    const next = vi.fn() as NextFunction

    await permissionVaidation(Permission.CREATE)(req, res, next)

    expect(next).toHaveBeenCalledTimes(1)
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: "Permission is not allowed" }))
  })
})
