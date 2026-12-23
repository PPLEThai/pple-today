/** What the กิจกรรมของฉัน card of the ฉัน tab says (docs/activity-redesign.md). */

import type { GetActivityJourneyResponse, GetMyActivitiesResponse } from '@api/backoffice/app'

import { bangkokToday, formatThaiDateWithYear } from './activity'

export interface ProfilePass {
  course: string
  title: string
  /** "20 พ.ย. 68", or `null` when PPLE Act has no date for it. */
  date: string | null
}

export interface ProfileJourney {
  stats: { label: string; value: number }[]
  passes: ProfilePass[]
  /** "ล่าสุด <title>" */
  lastAttended: string | null
}

export type ProfileActivities =
  | { status: 'loading' }
  | { status: 'error' }
  /** A delegate has no journey and no saved events. */
  | { status: 'ready'; delegated: true }
  | {
      status: 'ready'
      delegated: false
      savedCount: number
      journey: ProfileJourney | 'loading' | 'error'
    }

/** An answer already held stays on screen when asking again fails. */
export function profileActivities({
  mine,
  mineFailed,
  journey,
  journeyFailed,
}: {
  mine: Pick<GetMyActivitiesResponse, 'delegated' | 'saved'> | undefined
  mineFailed: boolean
  journey: GetActivityJourneyResponse | undefined
  journeyFailed: boolean
}): ProfileActivities {
  if (!mine) return { status: mineFailed ? 'error' : 'loading' }
  if (mine.delegated) return { status: 'ready', delegated: true }
  return {
    status: 'ready',
    delegated: false,
    savedCount: mine.saved.length,
    journey: journey ? profileJourney(journey) : journeyFailed ? 'error' : 'loading',
  }
}

export function profileJourney(journey: GetActivityJourneyResponse): ProfileJourney {
  const passes = passedCourses(journey.passes)
  return {
    stats: [
      { label: 'ครั้งที่เข้าร่วม', value: journey.attended },
      { label: 'จังหวัดที่ไป', value: journey.provinces.length },
      { label: 'หลักสูตรที่ผ่าน', value: passes.length },
    ],
    passes,
    lastAttended: journey.lastAttended && `ล่าสุด ${journey.lastAttended.title}`,
  }
}

/** One per course, at its latest date; the newest first. */
function passedCourses(passes: GetActivityJourneyResponse['passes']): ProfilePass[] {
  const dated = passes
    .map((pass) => ({ ...pass, day: passDay(pass) }))
    .sort((a, b) => (b.day ?? '').localeCompare(a.day ?? ''))
  return dated
    .filter((pass, index) => dated.findIndex((other) => other.course === pass.course) === index)
    .map((pass) => ({
      course: pass.course,
      title: `ผ่านหลักสูตร ${pass.courseLabel}`,
      date: pass.day && withoutWeekday(formatThaiDateWithYear(pass.day)),
    }))
}

/** The day of the course's event, else the Bangkok day the pass was recorded. */
function passDay(pass: GetActivityJourneyResponse['passes'][number]): string | null {
  if (pass.eventDate) return pass.eventDate
  const passedAt = pass.passedAt ? Date.parse(pass.passedAt) : NaN
  return Number.isNaN(passedAt) ? null : bangkokToday(new Date(passedAt))
}

/** "พฤ. 20 พ.ย. 68" → "20 พ.ย. 68" */
const withoutWeekday = (date: string) => date.slice(date.indexOf(' ') + 1)
