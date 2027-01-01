import { grade, normalize } from './grade.ts'
import type { Clip } from './types.ts'

export const MAX_GUESSES = 5

export type Hint =
  | { kind: 'slow'; rate: number }
  | { kind: 'pinyin'; text: string }
  | { kind: 'hanzi'; text: string }
  | { kind: 'gloss'; text: string }

export interface Guess {
  text: string
  hits: boolean[]
}

/** Plain JSON, so any front end can store it as it is. */
export interface Game {
  clipId: string
  guesses: Guess[]
  gaveUp?: boolean
}

export type Status = 'playing' | 'won' | 'lost'

export function newGame(clip: Clip): Game {
  return { clipId: clip.id, guesses: [] }
}

export function status(game: Game): Status {
  if (game.guesses.at(-1)?.hits.every(Boolean)) return 'won'
  return game.gaveUp || game.guesses.length >= MAX_GUESSES ? 'lost' : 'playing'
}

/** Returns the same game when it is over or the guess is blank. */
export function guess(clip: Clip, game: Game, text: string): Game {
  if (status(game) !== 'playing' || normalize(text).length === 0) return game
  return { ...game, guesses: [...game.guesses, { text: text.trim(), hits: grade(clip, text) }] }
}

/** Ends the game as lost. Returns the same game when it is already over. */
export function giveUp(game: Game): Game {
  return status(game) === 'playing' ? { ...game, gaveUp: true } : game
}

/** One more hint for each miss. */
export function hints(clip: Clip, misses: number): Hint[] {
  const word = clip.words[clip.hardest]!
  const all: Hint[] = [
    { kind: 'slow', rate: 0.6 },
    { kind: 'pinyin', text: clip.pinyin },
    { kind: 'hanzi', text: clip.hanzi },
    { kind: 'gloss', text: `${word.hanzi} (${word.pinyin}): ${word.gloss}` },
  ]
  return all.slice(0, misses)
}

/** What a guess got right: the chunks it has are named, the others only counted, in the order of the line. */
export function feedback(clip: Pick<Clip, 'chunks'>, hits: boolean[]): string {
  const parts = clip.chunks.map((c, i) => (hits[i] ? `✅ ${c.meaning}` : '❌ missing'))
  return `${hits.filter(Boolean).length} of ${parts.length} parts right: ${parts.join(', ')}`
}

/** Spoiler-free result to paste in a chat. */
export function share(date: string, game: Game, url: string): string {
  const score = status(game) === 'won' ? game.guesses.length : 'X'
  const grid = game.guesses.map((g) => g.hits.map((h) => (h ? '🟩' : '⬛')).join(''))
  return [`ricelnese ${date} ${score}/${MAX_GUESSES}`, ...grid, url].join('\n')
}
