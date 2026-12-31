import { copyFileSync, writeFileSync } from 'node:fs'
import { addDays, today, type Clip } from '@ricelnese/core'
import { MEDIA, poster } from '../../../scripts/cut.ts'
import { readClips, writeIndex } from '../../../packages/clips/write-index.ts'

/** What stops a clip from being saved, or undefined. */
export function problem(clip: Clip, clips: Clip[], now: string): string | undefined {
  const old = clips.find((c) => c.id === clip.id)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(clip.id)) return 'The id must be lowercase letters, digits and dashes.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clip.date) || addDays(clip.date, 0) !== clip.date) return 'The date is not valid.'
  if (clip.date !== old?.date) {
    if (old && old.date <= now) return `This clip already ran on ${old.date}, so its date cannot change.`
    if (clip.date <= now) return 'The date must be after today, so that days already played stay the same.'
    if (clips.some((c) => c.date === clip.date && c !== old)) return `Another clip runs on ${clip.date}.`
  }
  if (!clip.source.title || !clip.source.titleZh) return 'The title is missing.'
  if (!/^https?:\/\/./.test(clip.source.url)) return 'The source link must start with http.'
  if (!clip.context) return 'Describe the scene in a sentence.'
  if (!clip.hanzi || !clip.pinyin || !clip.translation) return 'The line, pinyin or translation is missing.'
  if (!clip.chunks.length) return 'Add at least one idea to grade.'
  if (clip.chunks.some((c) => !c.meaning || !c.accept.length)) return 'Each idea needs a name and phrases to accept.'
  if (!clip.words.length || clip.words.some((w) => !w.hanzi || !w.pinyin || !w.gloss)) return 'Each word needs characters, pinyin and a meaning.'
  if (!clip.words[clip.hardest]) return 'Choose the hardest word.'
  return undefined
}

/** The first day after today without its own clip. */
export function nextDate(clips: Clip[], now: string): string {
  let date = addDays(now, 1)
  while (clips.some((c) => c.date === date)) date = addDays(date, 1)
  return date
}

/** `media` is the cut clip; leave it out to change only the text of a clip that exists. */
export async function save(clip: Clip, isNew: boolean, media?: string) {
  const clips = readClips()
  const exists = clips.some((c) => c.id === clip.id)
  if (isNew && exists) throw new Error(`There is already a clip called ${clip.id}.`)
  if (!isNew && !exists) throw new Error(`There is no clip called ${clip.id}.`)
  if (isNew && !media) throw new Error('Cut the clip first.')
  const wrong = problem(clip, clips, today())
  if (wrong) throw new Error(wrong)
  if (media) {
    copyFileSync(media, `${MEDIA}/${clip.id}.mp4`)
    await poster(clip.id)
  }
  writeFileSync(`${import.meta.dirname}/../../../packages/clips/data/${clip.id}.json`, `${JSON.stringify(clip, null, 2)}\n`)
  writeIndex()
}
