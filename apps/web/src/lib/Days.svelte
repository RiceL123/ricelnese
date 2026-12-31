<script lang="ts">
  import { goto } from '$app/navigation'
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import { MAX_GUESSES } from '@ricelnese/core'
  import { getPlayer, type DayStatus } from './player.svelte.ts'

  /** Newest first. */
  let { dates }: { dates: string[] } = $props()

  const player = getPlayer()

  const FILTERS: { name: string; has: (status: DayStatus) => boolean }[] = [
    { name: 'all', has: () => true },
    { name: 'not played', has: (s) => s === 'unplayed' },
    { name: 'played', has: (s) => s !== 'unplayed' },
    { name: 'won', has: (s) => s === 'won' },
    { name: 'lost', has: (s) => s === 'lost' },
  ]
  let filter = $state.raw(FILTERS[0]!)

  const matching = (f: typeof filter) => dates.filter((date) => f.has(player.statusOf(date)))
  const shown = $derived(matching(filter))
  const others = $derived(shown.filter((date) => date !== page.params.date))

  function openRandom() {
    const date = others[Math.floor(Math.random() * others.length)]!
    const status = player.statusOf(date)
    goto(resolve('/(game)/[date=date]', { date }), { state: { practise: status === 'won' || status === 'lost' } })
  }

  function progress(date: string): string {
    const play = player.plays[date]
    const status = player.statusOf(date)
    const how = status === 'won' ? `won ${play!.game.guesses.length}/${MAX_GUESSES}` : play?.game.gaveUp ? 'gave up' : status
    return play?.title ? `${how} (${play.title})` : how
  }
</script>

<nav aria-labelledby="all-days">
  <h2 id="all-days">All days</h2>
  <p>
    <label>
      Show
      <select bind:value={filter}>
        {#each FILTERS as f (f.name)}<option value={f}>{f.name} ({matching(f).length})</option>{/each}
      </select>
    </label>
    <button type="button" onclick={openRandom} disabled={!others.length}>Random day</button>
  </p>
  <ul>
    {#each shown as date (date)}
      <li>
        <a href={resolve('/(game)/[date=date]', { date })} aria-current={date === page.params.date ? 'page' : undefined}>{date}</a>: {progress(date)}
      </li>
    {/each}
  </ul>
</nav>
