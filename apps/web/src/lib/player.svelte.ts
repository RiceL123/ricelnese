import { status, streak, today, type Game, type Status } from '@ricelnese/core'
import { createContext } from 'svelte'

export interface Play {
  game: Game
  /** The title picked in the bonus round. */
  bonus?: string
  /** The right title, once the bonus round has shown it. */
  title?: string
  /** Won on the puzzle's own day or before it, so it counts for the streak. */
  onDay?: boolean
}

export type DayStatus = Status | 'unplayed'

const KEY = 'ricelnese:v1'

const isPlay = (play: Play | undefined) =>
  typeof play?.game?.clipId === 'string' &&
  Array.isArray(play.game.guesses) &&
  play.game.guesses.every((g) => typeof g?.text === 'string' && Array.isArray(g.hits))

function read(): Record<string, Play> {
  try {
    const plays: Record<string, Play> = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return Object.fromEntries(Object.entries(plays ?? {}).filter(([, play]) => isPlay(play)))
  } catch {
    return {}
  }
}

/** What only the player's browser knows. Pages are built ahead, so there `today` is undefined until `load`. */
export class Player {
  today = $state<string>()
  /** Every game played in this browser, by date. */
  plays = $state<Record<string, Play>>({})

  streak = $derived.by(() => {
    if (!this.today) return 0
    const won = Object.entries(this.plays).filter(([, play]) => play.onDay && status(play.game) === 'won')
    return streak(won.map(([date]) => date), this.today)
  })

  load() {
    this.plays = read()
    this.tick()
  }

  tick() {
    this.today = today()
  }

  statusOf(date: string): DayStatus {
    const game = this.plays[date]?.game
    return !game || (!game.guesses.length && !game.gaveUp) ? 'unplayed' : status(game)
  }

  save(date: string, play: Play) {
    this.plays[date] = play
    try {
      localStorage.setItem(KEY, JSON.stringify(this.plays))
    } catch {
      // Storage is blocked or full: the game still works until the tab closes.
    }
  }
}

export const [getPlayer, setPlayer] = createContext<Player>()
