import { videoSize } from '#lib/server/video.ts'
import { START, clips } from '@ricelnese/clips'
import { addDays, clipFor, playableDates, today } from '@ricelnese/core'
import { error } from '@sveltejs/kit'
import type { EntryGenerator, PageServerLoad } from './$types'

const titles = [...new Set(clips.map((c) => c.source.title))].sort()

/** Every day from the first clip to a year from now, or to the last clip if that is later. */
export const entries: EntryGenerator = () => {
  const end = [addDays(today(), 366), clips.at(-1)!.date].sort().at(-1)!
  return playableDates(START, end).map((date) => ({ date }))
}

export const load: PageServerLoad = ({ params }) => {
  const clip = clipFor(clips, params.date)
  if (!clip) error(404, 'There is no clip for this day.')
  return { date: params.date, clip, titles, size: videoSize(`static/clips/${clip.id}.mp4`) }
}
