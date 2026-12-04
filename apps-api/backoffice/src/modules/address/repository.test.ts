import type { PrismaService } from '@pple-today/api-common/services'
import { describe, expect, test, vi } from 'vitest'

import { AddressRepository } from './repository'

// The repository file also exports an Elysia plugin that boots the config graph.
vi.mock('../../plugins/prisma', async () => ({
  PrismaServicePlugin: new (await import('elysia')).default({ name: 'PrismaServiceStub' }),
}))

describe('AddressRepository caching', () => {
  test('caches getProvinces across repeated calls and expires after TTL', async () => {
    let now = 1_000
    const findMany = vi
      .fn()
      .mockResolvedValue([{ province: 'กรุงเทพมหานคร' }, { province: 'เชียงใหม่' }])
    const prisma = { address: { findMany } } as unknown as PrismaService
    const repo = new AddressRepository(prisma, { cacheTtlMs: 60_000, now: () => now })

    const first = (await repo.getProvinces())._unsafeUnwrap()
    const second = (await repo.getProvinces())._unsafeUnwrap()

    expect(first).toEqual(['กรุงเทพมหานคร', 'เชียงใหม่'])
    expect(second).toEqual(first)
    expect(findMany).toHaveBeenCalledTimes(1)

    now += 60_001
    await repo.getProvinces()
    expect(findMany).toHaveBeenCalledTimes(2)
  })

  test('keys district, subDistrict, and postalCode caches by filter values', async () => {
    const findMany = vi
      .fn()
      .mockResolvedValueOnce([{ district: 'เขตบางรัก' }])
      .mockResolvedValueOnce([{ district: 'อำเภอเมืองเชียงใหม่' }])
      .mockResolvedValueOnce([{ subDistrict: 'สีลม' }])
      .mockResolvedValueOnce([{ postalCode: '10500' }])

    const prisma = { address: { findMany } } as unknown as PrismaService
    const repo = new AddressRepository(prisma)

    expect((await repo.getDistricts({ province: 'กรุงเทพมหานคร' }))._unsafeUnwrap()).toEqual([
      'เขตบางรัก',
    ])
    expect((await repo.getDistricts({ province: 'กรุงเทพมหานคร' }))._unsafeUnwrap()).toEqual([
      'เขตบางรัก',
    ])
    expect((await repo.getDistricts({ province: 'เชียงใหม่' }))._unsafeUnwrap()).toEqual([
      'อำเภอเมืองเชียงใหม่',
    ])
    expect(
      (
        await repo.getSubDistricts({ province: 'กรุงเทพมหานคร', district: 'เขตบางรัก' })
      )._unsafeUnwrap()
    ).toEqual(['สีลม'])
    expect(
      (
        await repo.getPostalCodes({
          province: 'กรุงเทพมหานคร',
          district: 'เขตบางรัก',
          subDistrict: 'สีลม',
        })
      )._unsafeUnwrap()
    ).toEqual(['10500'])

    expect(findMany).toHaveBeenCalledTimes(4)
  })

  test('does not cache failed queries', async () => {
    const findMany = vi
      .fn()
      .mockRejectedValueOnce(new Error('db unavailable'))
      .mockResolvedValueOnce([{ province: 'กรุงเทพมหานคร' }])

    const prisma = { address: { findMany } } as unknown as PrismaService
    const repo = new AddressRepository(prisma)

    const failed = await repo.getProvinces()
    expect(failed.isErr()).toBe(true)

    const recovered = await repo.getProvinces()
    expect(recovered._unsafeUnwrap()).toEqual(['กรุงเทพมหานคร'])
    expect(findMany).toHaveBeenCalledTimes(2)
  })
})
