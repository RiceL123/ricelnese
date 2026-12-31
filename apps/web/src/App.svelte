<script lang="ts">
  import { START, clips } from '@ricelnese/clips'
  import { MAX_GUESSES, clipFor, playableDates, status, streak, today } from '@ricelnese/core'
  import { tick } from 'svelte'
  import Puzzle from './Puzzle.svelte'
  import { store, wonOnDay } from './store.svelte.ts'

  let now = $state(today())
  let date = $state(dateFromHash())
  let heading = $state<HTMLElement>()

  const dates = $derived(playableDates(START, now))
  const clip = $derived(clipFor(clips, START, date))
  const days = $derived(streak(wonOnDay(), now))

  function dateFromHash(): string {
    const hash = location.hash.slice(1)
    return playableDates(START, now).includes(hash) ? hash : now
  }

  async function navigate() {
    now = today()
    date = dateFromHash()
    await tick()
    heading?.focus()
  }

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
    return store.plays[date]?.bonus ? ` (${clipFor(clips, START, date)!.source.title})` : ''
  }
</script>

<svelte:window onhashchange={navigate} />
<svelte:document onvisibilitychange={refresh} />

<header>
  <h1>ricelnese</h1>
  <p>Watch the clip, listen to the line, and type what it means in English.</p>
  <p>Streak: {days} {days === 1 ? 'day' : 'days'}</p>
</header>

<main>
  <h2 bind:this={heading} tabindex="-1">Clip for {date}</h2>
  <p role="status">
    {#if date !== now}<a href="#{now}">Play today's clip</a>{/if}
  </p>
  {#if clip}
    {#key date}
      <Puzzle {date} {clip} />
    {/key}
  {:else}
    <p>There is no clip for this date. The first one is on {START}.</p>
  {/if}
</main>

<nav aria-labelledby="all-days">
  <h2 id="all-days">All days</h2>
  <ul>
    {#each dates as d (d)}
      <li>
        <a href="#{d}" aria-current={d === date ? 'page' : undefined}>{d}</a>: {progress(d)}{title(d)}
      </li>
    {/each}
  </ul>
</nav>
