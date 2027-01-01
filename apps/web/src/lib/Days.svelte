<script module lang="ts">
  export interface DayInfo {
    date: string
    /** Of the clip. */
    id: string
    hanzi: string
    title: string
    types: string[]
  }
</script>

<script lang="ts">
  import { goto } from '$app/navigation'
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import { MAX_GUESSES, clipFor } from '@ricelnese/core'
  import { getPlayer, type DayStatus } from './player.svelte.ts'

  interface Props {
    /** Newest first. */
    dates: string[]
    /** In date order. Empty if it could not be loaded. */
    info: DayInfo[]
  }
  let { dates, info }: Props = $props()

  const player = getPlayer()

  const RESULTS: { name: string; has: (status: DayStatus) => boolean }[] = [
    { name: 'all', has: () => true },
    { name: 'not played', has: (s) => s === 'unplayed' },
    { name: 'played', has: (s) => s !== 'unplayed' },
    { name: 'won', has: (s) => s === 'won' },
    { name: 'lost', has: (s) => s === 'lost' },
  ]

  const days = $derived(
    dates.map((date) => {
      const about = clipFor(info, date)
      const saved = player.plays[date]
      // A saved game on another clip is from before this day got its own.
      const play = about && saved?.game.clipId !== about.id ? undefined : saved
      const status = play ? player.statusOf(date) : 'unplayed'
      const guesses = play?.game.guesses.length ?? 0
      return {
        date,
        status,
        // Where today's clip is from comes with its answer.
        title: play?.title ?? (date === player.today ? undefined : about?.title),
        // The characters are a hint, so they wait for the end of the game.
        hanzi: status === 'won' || status === 'lost' ? about?.hanzi : undefined,
        types: date === player.today && !play?.title ? [] : (about?.types ?? []),
        result: status === 'won' ? `won ${guesses}/${MAX_GUESSES}` : play?.game.gaveUp ? 'gave up' : status === 'unplayed' ? 'not played' : status,
        /** Fewest guesses first, then lost, then the rest. */
        rank: status === 'won' ? guesses : status === 'lost' ? MAX_GUESSES + 1 : status === 'playing' ? MAX_GUESSES + 2 : MAX_GUESSES + 3,
      }
    }),
  )
  type Day = (typeof days)[number]

  // Days that compare equal stay newest first.
  const SORTS: { name: string; compare: (a: Day, b: Day) => number }[] = [
    { name: 'newest', compare: () => 0 },
    { name: 'oldest', compare: (a, b) => a.date.localeCompare(b.date) },
    { name: 'title', compare: (a, b) => Number(!a.title) - Number(!b.title) || (a.title ?? '').localeCompare(b.title ?? '') },
    { name: 'best result', compare: (a, b) => a.rank - b.rank },
  ]

  let result = $state.raw(RESULTS[0]!)
  let sort = $state.raw(SORTS[0]!)
  let type = $state('')

  const types = $derived([...new Set(days.flatMap((day) => day.types))].sort())
  const shown = $derived(days.filter((day) => result.has(day.status) && (!type || day.types.includes(type))).sort(sort.compare))
  const others = $derived(shown.filter(({ date }) => date !== page.params.date))

  function openRandom() {
    const { date, status } = others[Math.floor(Math.random() * others.length)]!
    goto(resolve('/(game)/[date=date]', { date }), { state: { practise: status === 'won' || status === 'lost' } })
  }
</script>

<nav aria-labelledby="all-days">
  <h2 id="all-days">All days</h2>
  <div class="filters">
    <label>
      Result
      <select bind:value={result}>
        {#each RESULTS as r (r.name)}<option value={r}>{r.name}</option>{/each}
      </select>
    </label>
    <label>
      Type
      <select bind:value={type}>
        <option value="">all</option>
        {#each types as name (name)}<option>{name}</option>{/each}
      </select>
    </label>
    <label>
      Sort by
      <select bind:value={sort}>
        {#each SORTS as s (s.name)}<option value={s}>{s.name}</option>{/each}
      </select>
    </label>
  </div>
  <p>
    <button type="button" onclick={openRandom} disabled={!others.length}>Random day</button>
    {shown.length} {shown.length === 1 ? 'day' : 'days'}
  </p>
  <table>
    <thead>
      <tr><th scope="col">Day</th><th scope="col">From</th><th scope="col">Result</th></tr>
    </thead>
    <tbody>
      {#each shown as day (day.date)}
        <tr>
          <td><a href={resolve('/(game)/[date=date]', { date: day.date })} aria-current={day.date === page.params.date ? 'page' : undefined}>{day.date}</a></td>
          <td>{day.title ?? 'shown when you finish'}{#if day.types.length}<br />{day.types.join(', ')}{/if}{#if day.hanzi}<br /><span lang="zh-CN">{day.hanzi}</span>{/if}</td>
          <td>{day.result}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</nav>
