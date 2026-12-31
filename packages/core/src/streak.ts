import { addDays } from './schedule.ts'

/** Days in a row won on the day itself, up to today, or up to yesterday while today is unplayed. */
export function streak(wonOnDay: Iterable<string>, now: string): number {
  const won = new Set(wonOnDay)
  let date = won.has(now) ? now : addDays(now, -1)
  let n = 0
  for (; won.has(date); date = addDays(date, -1)) n++
  return n
}
