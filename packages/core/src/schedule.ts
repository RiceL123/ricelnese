const DAY = 86_400_000

const toDay = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY

/** The calendar date (YYYY-MM-DD) in a time zone; the device's own when it is left out. */
export function today(timeZone?: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(date: string, days: number): string {
  return new Date((toDay(date) + days) * DAY).toISOString().slice(0, 10)
}

/**
 * The clip for a day; `clips` are in date order. A day with no clip of its own repeats an earlier one, oldest first.
 * That looks only at clips dated before the day, so adding a later clip never changes a day already played.
 */
export function clipFor<T extends { date: string }>(clips: readonly T[], date: string): T | undefined {
  const past = clips.filter((c) => c.date <= date)
  const last = past.at(-1)
  if (!last) return undefined
  const gap = toDay(date) - toDay(last.date)
  return gap === 0 ? last : past[(gap - 1) % past.length]
}

/** Every playable date, newest first. */
export function playableDates(start: string, now: string): string[] {
  const n = toDay(now) - toDay(start) + 1
  return Array.from({ length: Math.max(0, n) }, (_, i) => addDays(now, -i))
}

/** Whether `playableDates` has the date, without making the list. */
export function isPlayable(date: string, start: string, now: string): boolean {
  const day = toDay(date)
  return day >= toDay(start) && day <= toDay(now) && addDays(date, 0) === date
}
