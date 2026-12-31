<script lang="ts">
  import { START, clips } from '@ricelnese/clips'
  import { MAX_GUESSES, addDays, clipFor, playableDates, status, streak, today } from '@ricelnese/core'
  import Puzzle from './Puzzle.svelte'
  import { store, wonOnDay } from './store.svelte.ts'

  const BASE = import.meta.env.BASE_URL
  // A day's page is <base>YYYY-MM-DD/. Days to come are not listed, but their links work up to the last clip,
  // and always for tomorrow, which is already today for someone further east. Anything else is today.
  const wanted = location.pathname.slice(BASE.length).replace(/\/$/, '')

  let now = $state(today())
  const lastOpen = [addDays(today(), 1), clips.at(-1)!.date].sort().at(-1)!
  const date = playableDates(START, lastOpen).includes(wanted) ? wanted : today()

  const dates = $derived(playableDates(START, now))
  const clip = clipFor(clips, date)
  const days = $derived(streak(wonOnDay(), now))

  // Midnight only updates `now`. The open puzzle stays, with a link to the new one.
  const refresh = () => (now = today())
  $effect(() => {
    const timer = setInterval(refresh, 30_000)
    return () => clearInterval(timer)
  })

  function progress(date: string): string {
    const game = store.plays[date]?.game
    if (!game?.guesses.length) return 'unplayed'
    const s = status(game)
    return s === 'won' ? `won ${game.guesses.length}/${MAX_GUESSES}` : s
  }

  /** The title, once the bonus round has revealed it. */
  function title(date: string): string {
    return store.plays[date]?.bonus ? ` (${clipFor(clips, date)!.source.title})` : ''
  }
</script>

<svelte:document onvisibilitychange={refresh} />

<header>
  <h1>ricelnese</h1>
  <p>Watch the clip, listen to the line, and type what it means in English.</p>
  <p>Streak: {days} {days === 1 ? 'day' : 'days'}</p>
</header>

<main>
  <h2>Clip for {date}</h2>
  <p role="status">
    {#if date !== now}<a href={BASE}>Play today's clip</a>{/if}
  </p>
  {#if clip}
    <Puzzle {date} {clip} />
  {:else}
    <p>There is no clip for this date. The first one is on {START}.</p>
  {/if}
</main>

<nav aria-labelledby="all-days">
  <h2 id="all-days">All days</h2>
  <ul>
    {#each dates as d (d)}
      <li>
        <a href="{BASE}{d}/" aria-current={d === date ? 'page' : undefined}>{d}</a>: {progress(d)}{title(d)}
      </li>
    {/each}
  </ul>
</nav>
