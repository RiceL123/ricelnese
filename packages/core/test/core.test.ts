import { expect, test } from 'vitest'
import { clipFor, feedback, giveUp, grade, guess, hints, isPlayable, newGame, normalize, parts, playableDates, share, status, streak, type Clip } from '../src/index.ts'

const clip: Clip = {
  id: 'x', date: '2026-12-31', language: 'zh-CN',
  source: { title: 'X', titleZh: 'X', kind: 'show', url: '', start: 0, end: 1 },
  context: 'Someone is still here.',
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
  expect(grade(clip, 'why havent you left yet')).toEqual([true, true, true])
  expect(normalize('thats it im sure youre well')).toEqual(normalize("that's it, I'm sure you're well"))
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
  expect(parts(clip, g.guesses[0]!.hits)).toEqual(['❌ Part 1: missing', '✅ Part 2: you', '❌ Part 3: missing'])
  expect(feedback(clip, g.guesses[0]!.hits)).toBe('1 of 3 parts right: ❌ missing | ✅ you | ❌ missing')
})

test('win and share', () => {
  const g = guess(clip, guess(clip, newGame(clip), 'you'), 'why are you still here')
  expect(status(g)).toBe('won')
  expect(share('2026-12-31', g, 'u')).toBe('ricelnese 2026-12-31 2/5\n⬛🟩⬛\n🟩🟩🟩\nu')
})

test('schedule', () => {
  const [a, b, c] = [{ date: '2026-12-30' }, { date: '2026-12-31' }, { date: '2027-01-03' }]
  const on = (date: string) => clipFor([a, b, c], date)
  expect(on('2026-12-29')).toBeUndefined()
  expect(on('2026-12-31')).toBe(b)
  expect([on('2027-01-01'), on('2027-01-02')]).toEqual([a, b])
  expect(on('2027-01-03')).toBe(c)
  expect(on('2027-01-06')).toBe(c)
  expect(clipFor([a, b], '2027-01-02')).toBe(on('2027-01-02'))
  expect(playableDates('2026-12-30', '2027-01-01')).toEqual(['2027-01-01', '2026-12-31', '2026-12-30'])
  const dates = ['2026-12-29', '2026-12-30', '2026-12-32', '2027-01-01', '2027-01-02', '2026-12-31T00', '', 'x']
  expect(dates.filter((date) => isPlayable(date, '2026-12-30', '2027-01-01'))).toEqual(['2026-12-30', '2027-01-01'])
  expect(isPlayable('2027-02-31', '2026-12-30', '2027-12-31')).toBe(false)
})

test('streak', () => {
  expect(streak(['2026-12-30', '2026-12-31'], '2027-01-01')).toBe(2)
  expect(streak(['2026-12-30'], '2027-01-01')).toBe(0)
  expect(streak(['2026-12-31', '2027-01-01'], '2027-01-01')).toBe(2)
})

test('giving up loses, and changes nothing once the game is over', () => {
  const lost = giveUp(guess(clip, newGame(clip), 'you'))
  expect(status(lost)).toBe('lost')
  expect(guess(clip, lost, clip.translation)).toBe(lost)
  expect(giveUp(lost)).toBe(lost)
  expect(share('2026-12-31', lost, 'u')).toContain('X/5')
  const won = guess(clip, newGame(clip), clip.translation)
  expect(giveUp(won)).toBe(won)
})
