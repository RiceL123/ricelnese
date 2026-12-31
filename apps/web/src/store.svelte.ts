import { START, clips } from '@ricelnese/clips'
import { clipFor, status, type Game } from '@ricelnese/core'

export interface Play {
  game: Game
  /** The title picked in the bonus round. */
  bonus?: string
  /** Won on the puzzle's own day, so it counts for the streak. */
  onDay?: boolean
}

const KEY = 'ricelnese:v1'

/** False for damaged data, and for a game on a clip that is no longer that date's. */
function isValid(date: string, play: Play | undefined): boolean {
  const clip = clipFor(clips, START, date)
  const game = play?.game
  return (
    clip !== undefined &&
    game?.clipId === clip.id &&
    Array.isArray(game.guesses) &&
    game.guesses.every(
      (g) => typeof g?.text === 'string' && Array.isArray(g.hits) && g.hits.length === clip.chunks.length,
    )
  )
}

function load(): Record<string, Play> {
  try {
    const plays: Record<string, Play> = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return Object.fromEntries(Object.entries(plays ?? {}).filter(([date, play]) => isValid(date, play)))
  } catch {
    return {}
  }
}

/** Every game played in this browser, by date. */
export const store = $state({ plays: load() })

export function save(date: string, play: Play) {
  store.plays[date] = play
  try {
    localStorage.setItem(KEY, JSON.stringify(store.plays))
  } catch {
    // Storage is blocked or full: the game still works until the tab closes.
  }
}

// Another tab saved a game.
addEventListener('storage', () => (store.plays = load()))

export function wonOnDay(): string[] {
  return Object.keys(store.plays).filter((date) => {
    const play = store.plays[date]!
    return play.onDay && status(play.game) === 'won'
  })
}
