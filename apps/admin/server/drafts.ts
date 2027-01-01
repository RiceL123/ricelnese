import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { grade, normalize, today, type Clip } from '@ricelnese/core'
import { MEDIA } from '../../../scripts/cut.ts'
import { readClips } from '../../../packages/clips/write-index.ts'
import { edgeWarnings, loudness, seconds } from './media.ts'
import { nextDate, problem, save } from './save.ts'

export const DRAFTS = `${import.meta.dirname}/../drafts`
mkdirSync(DRAFTS, { recursive: true })

export interface Draft {
  clip: Clip
  /** Who made it, such as a model's name. */
  by: string
  /** How the line, speaker and source were verified, and any doubts. */
  evidence: string
  /** Translations that must win, and ones that must not. */
  right: string[]
  wrong: string[]
  state: 'waiting' | 'needs changes'
  reviews: { by: string; verdict: string; note: string }[]
}

const file = (id: string) => `${DRAFTS}/${id}.json`

export function readDrafts(): Draft[] {
  return readdirSync(DRAFTS).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${DRAFTS}/${f}`, 'utf8')))
}

export function readDraft(id: string): Draft {
  const draft = readDrafts().find((d) => d.clip.id === id)
  if (!draft) throw new Error(`There is no draft called ${id}.`)
  return draft
}

/** The video of a draft, or of the published clip when a draft changes only its text. */
export function mediaOf(id: string): string {
  return [`${DRAFTS}/${id}.mp4`, `${MEDIA}/${id}.mp4`].find(existsSync) ?? ''
}

export function gradingErrors(clip: Pick<Clip, 'chunks' | 'translation'>, right: string[], wrong: string[]): string[] {
  const misses = (text: string) => {
    // grade() passes the translation itself whatever the phrases are, which would hide gaps in them here.
    const hits = grade({ ...clip, translation: '' }, text)
    return clip.chunks.filter((_, i) => !hits[i]).map((c) => c.meaning)
  }
  const errors = [clip.translation, ...right].flatMap((text) => {
    const missed = misses(text)
    return missed.length ? [`"${text}" should win, but misses: ${missed.join(', ')}.`] : []
  })
  return [...errors, ...wrong.filter((text) => !misses(text).length).map((text) => `"${text}" should not win, but does.`)]
}

/** Errors stop a clip. Warnings are for its maker and reviewer to judge. */
export async function check(clip: Clip, media: string, right: string[], wrong: string[]) {
  const clips = readClips()
  const errors: string[] = []
  const warnings: string[] = []
  const wrongField = problem(clip, clips, today())
  if (wrongField) errors.push(wrongField)
  if (new Set(right.map((t) => normalize(t).join(' '))).size < 6) errors.push('Give at least 6 different translations that should win.')
  if (wrong.length < 3) errors.push('Give at least 3 translations that should not win.')
  errors.push(...gradingErrors(clip, right, wrong))

  const others = clips.filter((c) => c.id !== clip.id)
  if (others.some((c) => c.hanzi === clip.hanzi)) errors.push('Another clip already has this line.')
  const sameTitle = others.find((c) => c.source.titleZh === clip.source.titleZh && c.source.title !== clip.source.title)
  if (sameTitle) errors.push(`Other clips write the title as "${sameTitle.source.title}". Use the same one, so players see one name for it.`)
  if (clip.chunks.length > 4) warnings.push('More than 4 ideas are hard to hit. Keep only those a fair translation must have.')
  if (clip.id.includes('song') && !clip.source.song) warnings.push('If the line is sung, mark it with song: true.')
  if (!clip.context.includes(clip.source.title)) warnings.push('The context does not name the title.')
  if (!/\((19|20)\d\d\)/.test(clip.context)) warnings.push('The context has no year in brackets.')

  const length = await seconds(media)
  if (length < 1.5 || length > 10) warnings.push(`The clip is ${length.toFixed(1)} s long. 2 to 8 is best.`)
  warnings.push(...edgeWarnings(await loudness(media, 0, length)))
  return { errors, warnings }
}

/** Files a clip for review. The same id again replaces the draft, or proposes a change to a published clip. */
export async function submit(input: Omit<Draft, 'state' | 'reviews' | 'clip'> & { clip: Omit<Clip, 'date'> }, media?: string) {
  const clips = readClips()
  const { id, ...rest } = input.clip
  const clip: Clip = { id, date: clips.find((c) => c.id === id)?.date ?? nextDate(clips, today()), ...rest }
  // Before anything is written: the id becomes a file name.
  const early = problem(clip, clips, today())
  if (early) throw new Error(early)
  const video = media ?? mediaOf(id)
  if (!video) throw new Error('Cut the clip first and pass its file.')
  const { errors, warnings } = await check(clip, video, input.right, input.wrong)
  if (errors.length) throw new Error(`Not submitted. Fix these:\n- ${errors.join('\n- ')}`)
  if (media) copyFileSync(media, `${DRAFTS}/${id}.mp4`)
  const reviews = readDrafts().find((d) => d.clip.id === id)?.reviews ?? []
  writeFileSync(file(id), JSON.stringify({ ...input, clip, state: 'waiting', reviews } satisfies Draft, null, 2))
  return warnings
}

function remove(id: string) {
  rmSync(file(id), { force: true })
  rmSync(`${DRAFTS}/${id}.mp4`, { force: true })
}

export type Verdict = 'approve' | 'request changes' | 'reject'

/** Approving puts the clip in packages/clips on its day. Publishing it is a separate step. */
export async function decide(id: string, by: string, verdict: Verdict, note: string, date?: string): Promise<string> {
  const draft = readDraft(id)
  if (by.trim().toLowerCase() === draft.by.trim().toLowerCase()) throw new Error('Someone other than its maker must review a clip.')
  if (verdict !== 'approve' && !note.trim()) throw new Error('Say what is wrong in the note.')
  if (verdict === 'reject') {
    remove(id)
    return `Rejected and deleted ${id}.`
  }
  if (verdict === 'request changes') {
    writeFileSync(file(id), JSON.stringify({ ...draft, state: 'needs changes', reviews: [...draft.reviews, { by, verdict, note }] }, null, 2))
    return `Sent ${id} back to ${draft.by}.`
  }
  if (draft.state !== 'waiting') throw new Error('Changes were asked for. Its maker must submit it again first.')
  const clips = readClips()
  const old = clips.find((c) => c.id === id)
  // The day proposed when it was submitted may have been taken or have passed since.
  const clip = { ...draft.clip, date: old?.date ?? date ?? nextDate(clips, today()) }
  const video = `${DRAFTS}/${id}.mp4`
  await save(clip, !old, existsSync(video) ? video : undefined)
  remove(id)
  return `Approved ${id}. It runs on ${clip.date}, once it is published.`
}
