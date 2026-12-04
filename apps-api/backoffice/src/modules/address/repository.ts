import { PrismaService } from '@pple-today/api-common/services'
import { fromRepositoryPromise } from '@pple-today/api-common/utils'
import Elysia from 'elysia'
import { err, ok } from 'neverthrow'

import { PrismaServicePlugin } from '../../plugins/prisma'
import { TtlCache } from '../../utils/ttl-cache'

// Thai administrative divisions rarely change, while `SELECT DISTINCT ON` over
// 7.5k Thai UTF-8 strings incurs a ~200ms collation sort on every uncached hit.
const ADDRESS_CACHE_TTL_MS = 24 * 60 * 60 * 1000
const ADDRESS_CACHE_MAX_ENTRIES = 2048

export class AddressRepository {
  private readonly cache: TtlCache<string[]>

  constructor(
    private readonly prismaService: PrismaService,
    options?: { cacheTtlMs?: number; now?: () => number }
  ) {
    this.cache = new TtlCache<string[]>({
      ttlMs: options?.cacheTtlMs ?? ADDRESS_CACHE_TTL_MS,
      maxEntries: ADDRESS_CACHE_MAX_ENTRIES,
      now: options?.now,
    })
  }

  private async cachedQuery(cacheKey: string, query: () => Promise<string[]>) {
    const cached = this.cache.get(cacheKey)
    if (cached !== undefined) {
      return ok(cached)
    }

    const result = await fromRepositoryPromise(query())
    if (result.isErr()) {
      return err(result.error)
    }

    this.cache.set(cacheKey, result.value)
    return ok(result.value)
  }

  async getProvinces() {
    return this.cachedQuery('provinces', async () => {
      const provinces = await this.prismaService.address.findMany({
        distinct: ['province'],
        select: { province: true },
        orderBy: { province: 'asc' },
      })
      return provinces.map((province) => province.province)
    })
  }

  async getDistricts(filters?: { province?: string }) {
    const cacheKey = `districts:${filters?.province ?? ''}`
    return this.cachedQuery(cacheKey, async () => {
      const districts = await this.prismaService.address.findMany({
        where: {
          province: filters?.province && { equals: filters.province },
        },
        distinct: ['district'],
        select: { district: true },
        orderBy: { district: 'asc' },
      })
      return districts.map(({ district }) => district)
    })
  }

  async getSubDistricts(filters?: { province?: string; district?: string }) {
    const cacheKey = `subDistricts:${filters?.province ?? ''}:${filters?.district ?? ''}`
    return this.cachedQuery(cacheKey, async () => {
      const subDistricts = await this.prismaService.address.findMany({
        where: {
          province: filters?.province && { equals: filters.province },
          district: filters?.district && { equals: filters.district },
        },
        distinct: ['subDistrict'],
        select: { subDistrict: true },
        orderBy: { subDistrict: 'asc' },
      })
      return subDistricts.map(({ subDistrict }) => subDistrict)
    })
  }

  async getPostalCodes(filters?: { province?: string; district?: string; subDistrict?: string }) {
    const cacheKey = `postalCodes:${filters?.province ?? ''}:${filters?.district ?? ''}:${filters?.subDistrict ?? ''}`
    return this.cachedQuery(cacheKey, async () => {
      const postalCodes = await this.prismaService.address.findMany({
        where: {
          province: filters?.province && { equals: filters.province },
          district: filters?.district && { equals: filters.district },
          subDistrict: filters?.subDistrict && { equals: filters.subDistrict },
        },
        distinct: ['postalCode'],
        select: { postalCode: true },
        orderBy: { postalCode: 'asc' },
      })
      return postalCodes.map(({ postalCode }) => postalCode)
    })
  }
}

export const AddressRepositoryPlugin = new Elysia({ name: 'AddressRepository' })
  .use(PrismaServicePlugin)
  .decorate(({ prismaService }) => ({
    addressRepository: new AddressRepository(prismaService),
  }))
