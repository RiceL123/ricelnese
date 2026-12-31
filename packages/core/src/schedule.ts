const DAY = 86_400_000

const toDay = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY

/** The calendar date (YYYY-MM-DD) in a time zone; the device's own when it is left out. */
export function today(timeZone?: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(date: string, days: number): string {
  return new Date((toDay(date) + days) * DAY).toISOString().slice(0, 10)
}

/** Clips run one a day from `start`, in order, and begin again after the last. */
export function clipFor<T>(clips: readonly T[], start: string, date: string): T | undefined {
  const n = toDay(date) - toDay(start)
  return n >= 0 ? clips[n % clips.length] : undefined
}

/** Every playable date, newest first. */
export function playableDates(start: string, now: string): string[] {
  const n = toDay(now) - toDay(start) + 1
  return Array.from({ length: Math.max(0, n) }, (_, i) => addDays(now, -i))
}
