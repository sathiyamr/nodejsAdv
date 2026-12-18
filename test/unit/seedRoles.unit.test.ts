import { describe, expect, it } from "vitest"
import RoleModel, { ROLES } from "../../src/models/RoleModel.ts"
import { seedRoles } from "../../src/database/seedRoles.ts"

describe("seedRoles", () => {
  it("creates missing roles and avoids duplicates when re-run", async () => {
    // test/setup.ts seeds ROLES.USER before each test, so only Admin should be newly created
    const firstRun = await seedRoles()

    expect(firstRun).toHaveLength(2)
    expect(firstRun.find((entry) => entry.role.code === ROLES.USER)?.created).toBe(false)
    expect(firstRun.find((entry) => entry.role.code === ROLES.ADMIN)?.created).toBe(true)

    const secondRun = await seedRoles()
    expect(secondRun.every((entry) => entry.created === false)).toBe(true)

    const allRoles = await RoleModel.find({}).lean()
    expect(allRoles).toHaveLength(2)
    expect(allRoles.map((r) => r.code).sort()).toEqual([ROLES.ADMIN, ROLES.USER])
  })
})
