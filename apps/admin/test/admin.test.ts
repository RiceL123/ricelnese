import { clips } from '@ricelnese/clips'
import type { Clip } from '@ricelnese/core'
import { expect, test } from 'vitest'
import { nextDate, problem } from '../server/save.ts'
import { cached, parseCues, pickTrack } from '../server/video.ts'

const NOW = '2026-12-31'
const old = clips.filter((c) => c.date <= NOW)
const clip: Clip = { ...old[0]!, id: 'new-one', date: '2027-01-01' }

test('every clip in the repo could be saved again', () => {
  for (const c of clips) expect(problem(c, clips, NOW)).toBeUndefined()
})

test('songs keep their mark', () => {
  expect(clips.filter((c) => c.source.song).length).toBeGreaterThanOrEqual(14)
})

test('a new clip needs a free day after today', () => {
  expect(nextDate(old, NOW)).toBe('2027-01-01')
  expect(nextDate([...old, clip], NOW)).toBe('2027-01-02')
  expect(problem(clip, old, NOW)).toBeUndefined()
  expect(problem({ ...clip, date: NOW }, old, NOW)).toContain('after today')
  expect(problem({ ...clip, date: '2027-02-30' }, old, NOW)).toContain('not valid')
  expect(problem({ ...clip, id: 'other' }, [...old, clip], NOW)).toContain('Another clip')
  expect(problem({ ...old[0]!, date: '2027-01-01' }, old, NOW)).toContain('already ran')
})

test('players need the scene and a link to the source', () => {
  expect(problem({ ...clip, context: '' }, old, NOW)).toContain('scene')
  expect(problem({ ...clip, source: { ...clip.source, url: '' } }, old, NOW)).toContain('link')
})

test('ids and files cannot leave their folders', () => {
  expect(problem({ ...clip, id: '../x' }, old, NOW)).toContain('id')
  expect(() => cached('../package.json')).toThrow()
  expect(() => cached('nothing.mp4')).toThrow()
})

test('subtitles: a person before a machine, Chinese before English', () => {
  const t = (url: string) => [{ ext: 'vtt', url: 'no' }, { ext: 'json3', url }]
  const info = { title: '', webpage_url: '' }
  expect(pickTrack({ ...info, subtitles: { en: t('en'), 'zh-Hant': t('hant'), 'zh-Hans': t('hans') } })?.url).toBe('hans')
  expect(pickTrack({ ...info, subtitles: { en: t('en') }, automatic_captions: { 'zh-orig': t('auto') } })?.url).toBe('auto')
  // Machine translations into Chinese are not what is said.
  expect(pickTrack({ ...info, language: 'en', automatic_captions: { 'zh-Hans': t('made up') } })).toBeUndefined()
  expect(parseCues({ events: [{ tStartMs: 1500, dDurationMs: 500, segs: [{ utf8: '你' }, { utf8: '好\n' }] }, { tStartMs: 1 }] })).toEqual([
    { start: 1.5, end: 2, text: '你好' },
  ])
})
