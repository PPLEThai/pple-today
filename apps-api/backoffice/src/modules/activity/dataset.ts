import { ElysiaLoggerInstance } from '@pple-today/api-common/plugins'
import { TSchema } from '@sinclair/typebox'
import { err, ok, Result } from 'neverthrow'

import { ActDatasetPage, ActStatus, AnswerSource, readAnswer, readEach } from './act-answers'
import { ACT_EVENTS, PlatformClient, PlatformFailure } from './platform-client'

/** The most objects the platform puts in one page. */
const PAGE_LIMIT = '1000'
/** Far more than Act holds; only stops a cursor that never ends. */
const MAX_PAGES = 50
const ATTEMPTS = 3

const UNREADABLE: PlatformFailure = { kind: 'no_answer', reason: 'unreadable' }

/**
 * Every object of one `act/events` Object Type. No user token: it is public.
 * A walk that sees the snapshot change starts over, so one result never mixes
 * two sweeps.
 */
export async function readDataset<T extends TSchema>(
  platform: PlatformClient,
  logger: Pick<ElysiaLoggerInstance, 'warn'>,
  objectType: string,
  schema: T
) {
  const source: AnswerSource = { logger, entry: ACT_EVENTS, path: `/${objectType}` }
  const walked = await walk(platform, source)

  return walked.andThen((objects) => {
    const items = readEach(schema, objects, source)
    // All of them wrong is a changed contract, not an empty calendar.
    return items.length === 0 && objects.length > 0 ? err(UNREADABLE) : ok(items)
  })
}

/**
 * Act's switch: `production` in the singleton `status`. No object there yet
 * (before the first sweep) means the same as `false`.
 */
export async function readProduction(
  platform: PlatformClient,
  logger: Pick<ElysiaLoggerInstance, 'warn'>
): Promise<Result<boolean, PlatformFailure>> {
  const source: AnswerSource = { logger, entry: ACT_EVENTS, path: '/status' }
  const result = await platform.call({ entry: source.entry, path: source.path })

  return result.andThen((value) => {
    const answer = readAnswer(ActStatus, value, source)
    return answer ? ok(answer.object?.production ?? false) : err(UNREADABLE)
  })
}

async function walk(
  platform: PlatformClient,
  source: AnswerSource
): Promise<Result<unknown[], PlatformFailure>> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const objects: unknown[] = []
    let next: string | null = null
    let snapshot: number | null | undefined

    for (let page = 0; page < MAX_PAGES; page++) {
      const result: Result<unknown, PlatformFailure> = await platform.call({
        entry: source.entry,
        path: source.path,
        query: next === null ? { limit: PAGE_LIMIT } : { limit: PAGE_LIMIT, next },
      })
      if (result.isErr()) return err(result.error)

      const answer = readAnswer(ActDatasetPage, result.value, source)
      if (!answer) return err(UNREADABLE)
      if (page > 0 && answer.snapshot !== snapshot) break

      snapshot = answer.snapshot
      objects.push(...answer.objects)
      next = answer.next
      if (next === null) return ok(objects)
    }
  }

  source.logger.warn({
    message: 'PPLE Act Dataset could not be read whole',
    entry: source.entry,
    path: source.path,
  })
  return err(UNREADABLE)
}
