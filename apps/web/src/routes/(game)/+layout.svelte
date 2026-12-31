<script lang="ts">
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import { Player, setPlayer } from '#lib/player.svelte.ts'
  import { MAX_GUESSES, playableDates, status } from '@ricelnese/core'
  import { onMount } from 'svelte'
  import type { LayoutProps } from './$types'

  let { data, children }: LayoutProps = $props()

  const player = setPlayer(new Player())
  const dates = $derived(player.today ? playableDates(data.start, player.today) : [])

  onMount(() => {
    player.load()
    const timer = setInterval(() => player.tick(), 30_000)
    return () => clearInterval(timer)
  })

  function progress(date: string): string {
    const play = player.plays[date]
    if (!play || (!play.game.guesses.length && !play.game.gaveUp)) return 'unplayed'
    const s = status(play.game)
    return `${s === 'won' ? `won ${play.game.guesses.length}/${MAX_GUESSES}` : play.game.gaveUp ? 'gave up' : s}${play.title ? ` (${play.title})` : ''}`
  }
</script>

<!-- Another tab saved a game. -->
<svelte:window onstorage={() => player.load()} />
<svelte:document onvisibilitychange={() => player.tick()} />

<header>
  <h1>ricelnese</h1>
  <p>Watch the clip, listen to the line, and type what it means in English.</p>
  {#if player.today}<p>Streak: {player.streak} {player.streak === 1 ? 'day' : 'days'}</p>{/if}
</header>

<main>
  {@render children()}
</main>

{#if player.today}
  <nav aria-labelledby="all-days">
    <h2 id="all-days">All days</h2>
    <ul>
      {#each dates as date (date)}
        <li>
          <a href={resolve('/(game)/[date=date]', { date })} aria-current={date === page.params.date ? 'page' : undefined}>{date}</a>: {progress(date)}
        </li>
      {/each}
    </ul>
  </nav>
{/if}
