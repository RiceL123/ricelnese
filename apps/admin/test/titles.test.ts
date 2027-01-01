import { clips } from '@ricelnese/clips'
import { tagsOf, titles } from '@ricelnese/clips/titles'
import { expect, test } from 'vitest'

test('every title has tags: add new ones to packages/clips/src/titles.ts', () => {
  expect(clips.map((c) => c.source.title).filter((title) => !titles[title])).toEqual([])
  for (const { source } of clips) if (source.kind !== 'meme') expect(!titles[source.title]!.form).toBe(source.kind === 'game')
})

test('every title says where its facts come from', () => {
  for (const [title, { sources }] of Object.entries(titles)) expect([title, sources.every((s) => s.startsWith('https://')) && sources.length > 0]).toEqual([title, true])
})

test('tags come from the title and the clip', () => {
  const song = clips.find((c) => c.source.song && c.source.title === 'Link Click')!
  expect(tagsOf(song)).toEqual({
    Type: ['Show', 'Donghua', 'Song'],
    Title: ['Link Click'],
    Creator: ['Li Haoling'],
    Studio: ['LAN Studio'],
    Genre: ['Drama', 'Mystery', 'Suspense'],
    Tag: ['Time travel'],
    Year: ['2021'],
  })
})
