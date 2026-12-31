import { expect, test } from 'vitest'
import { clipFor, feedback, grade, guess, hints, newGame, playableDates, share, status, streak, type Clip } from '../src/index.ts'

const clip: Clip = {
  id: 'x', language: 'zh-CN',
  source: { title: 'X', titleZh: 'X', kind: 'show', url: '', start: 0, end: 1 },
  hanzi: '你怎么还没走？', pinyin: 'nǐ zěnme hái méi zǒu?', translation: "Why haven't you left yet?",
  chunks: [
    { meaning: 'why', accept: ['why', 'how come'] },
    { meaning: 'you', accept: ['you'] },
    { meaning: 'still here', accept: ['still here', 'not left', 'not you left'] },
  ],
  words: [{ hanzi: '走', pinyin: 'zǒu', gloss: 'to leave' }], hardest: 0,
}

test('grades by meaning, not by wording', () => {
  expect(grade(clip, "why haven't you left yet")).toEqual([true, true, true])
  expect(grade(clip, 'How come you are STILL here?!')).toEqual([true, true, true])
  expect(grade(clip, 'where are your keys')).toEqual([false, false, false])
})

test('five misses lose, each but the last with one more hint', () => {
  let g = newGame(clip)
  expect(guess(clip, g, ' ?! ')).toBe(g)
  for (let i = 0; i < 5; i++) {
    expect(hints(clip, g.guesses.length)).toHaveLength(i)
    g = guess(clip, g, 'you')
  }
  expect(status(g)).toBe('lost')
  expect(guess(clip, g, 'why are you still here')).toBe(g)
  expect(feedback(clip, g.guesses[0]!.hits)).toBe('[ ? ] [you] [ ? ]')
})

test('win and share', () => {
  const g = guess(clip, guess(clip, newGame(clip), 'you'), 'why are you still here')
  expect(status(g)).toBe('won')
  expect(share('2026-12-31', g, 'u')).toBe('ricelnese 2026-12-31 2/5\n⬛🟩⬛\n🟩🟩🟩\nu')
})

test('schedule', () => {
  expect(clipFor(['a', 'b'], '2026-12-31', '2026-12-30')).toBeUndefined()
  expect(clipFor(['a', 'b'], '2026-12-31', '2027-01-01')).toBe('b')
  expect(clipFor(['a', 'b'], '2026-12-31', '2027-01-02')).toBe('a')
  expect(playableDates('2026-12-30', '2027-01-01')).toEqual(['2027-01-01', '2026-12-31', '2026-12-30'])
})

test('streak', () => {
  expect(streak(['2026-12-30', '2026-12-31'], '2027-01-01')).toBe(2)
  expect(streak(['2026-12-30'], '2027-01-01')).toBe(0)
  expect(streak(['2026-12-31', '2027-01-01'], '2027-01-01')).toBe(2)
})
