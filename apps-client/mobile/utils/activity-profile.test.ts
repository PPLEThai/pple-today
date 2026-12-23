import { describe, expect, test } from 'vitest'

import type { GetActivityJourneyResponse } from '@api/backoffice/app'

import { profileActivities, profileJourney } from './activity-profile'

const pass = (
  course: string,
  eventDate: string | null,
  passedAt: string | null = null
): GetActivityJourneyResponse['passes'][number] => ({
  course,
  courseLabel: course.toUpperCase(),
  eventId: 1,
  eventDate,
  passedAt,
})

const journey: GetActivityJourneyResponse = {
  attended: 7,
  attendedThisYear: 3,
  provinces: ['บุรีรัมย์', 'สมุทรสงคราม'],
  lastAttended: { eventId: 2, title: 'สมาชิกสัมพันธ์อำเภอสตึก', date: '2025-11-20' },
  passes: [pass('pp101', '2025-11-20')],
}

describe('profileJourney', () => {
  test('counts and names what the design shows', () => {
    expect(profileJourney(journey)).toEqual({
      stats: [
        { label: 'ครั้งที่เข้าร่วม', value: 7 },
        { label: 'จังหวัดที่ไป', value: 2 },
        { label: 'หลักสูตรที่ผ่าน', value: 1 },
      ],
      passes: [{ course: 'pp101', title: 'ผ่านหลักสูตร PP101', date: '20 พ.ย. 68' }],
      lastAttended: 'ล่าสุด สมาชิกสัมพันธ์อำเภอสตึก',
    })
  })

  test('lists each course once, at its latest date, newest first', () => {
    const { passes, stats } = profileJourney({
      ...journey,
      passes: [
        pass('pp101', '2024-01-05'),
        pass('old', null),
        pass('pp102', '2025-03-01'),
        pass('pp101', '2025-11-20'),
      ],
    })
    expect(passes.map((entry) => [entry.course, entry.date])).toEqual([
      ['pp101', '20 พ.ย. 68'],
      ['pp102', '1 มี.ค. 68'],
      ['old', null],
    ])
    expect(stats[2].value).toBe(3)
  })

  test('falls back to the Bangkok day the pass was recorded', () => {
    const { passes } = profileJourney({
      ...journey,
      passes: [pass('pp101', null, '2025-11-19T18:00:00Z'), pass('pp102', null, 'not a time')],
    })
    expect(passes.map((entry) => entry.date)).toEqual(['20 พ.ย. 68', null])
  })

  test('has no "latest" before the first attendance', () => {
    expect(profileJourney({ ...journey, lastAttended: null }).lastAttended).toBeNull()
  })
})

describe('profileActivities', () => {
  const mine = { delegated: false, saved: [] }
  const answered = { mine, mineFailed: false, journey, journeyFailed: false }

  test('loads, then fails, as a whole while /me has not answered', () => {
    expect(profileActivities({ ...answered, mine: undefined })).toEqual({ status: 'loading' })
    expect(profileActivities({ ...answered, mine: undefined, mineFailed: true })).toEqual({
      status: 'error',
    })
  })

  test('keeps an answer it holds when asking again fails', () => {
    expect(
      profileActivities({ mine, mineFailed: true, journey, journeyFailed: true })
    ).toMatchObject({ status: 'ready', journey: { lastAttended: expect.any(String) } })
  })

  test('says the journey is loading or failed on its own', () => {
    const without = { ...answered, journey: undefined }
    expect(profileActivities(without)).toMatchObject({ status: 'ready', journey: 'loading' })
    expect(profileActivities({ ...without, journeyFailed: true })).toMatchObject({
      status: 'ready',
      journey: 'error',
    })
  })

  test('gives a delegate neither journey nor saved events', () => {
    expect(profileActivities({ ...answered, mine: { delegated: true, saved: [] } })).toEqual({
      status: 'ready',
      delegated: true,
    })
  })
})
