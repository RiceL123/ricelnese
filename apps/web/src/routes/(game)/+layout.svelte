<script lang="ts">
  import Days from '#lib/Days.svelte'
  import { Player, setPlayer } from '#lib/player.svelte.ts'
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import { playableDates } from '@ricelnese/core'
  import { onMount } from 'svelte'
  import type { LayoutProps } from './$types'

  let { data, children }: LayoutProps = $props()

  const player = setPlayer(new Player())
  const dates = $derived(player.today ? playableDates(data.start, player.today) : [])
  /** The saved games are loaded and the home page has moved on to a day. */
  const ready = $derived(!!player.today && !!page.params.date)

  onMount(() => {
    player.load()
    const timer = setInterval(() => player.tick(), 30_000)
    return () => clearInterval(timer)
  })
</script>

<!-- Another tab saved a game. -->
<svelte:window onstorage={() => player.load()} />
<svelte:document onvisibilitychange={() => player.tick()} />

<header>
  <h1><a href={resolve('/(game)')}>ricelnese</a></h1>
  <p>Watch the clip, listen to the line, and type what it means in English.</p>
  <p>Streak: {#if player.today}{player.streak} {player.streak === 1 ? 'day' : 'days'}{:else}...{/if}</p>
</header>

<!-- Until then the footer stays below the screen, so that it does not jump when the rest appears. -->
<main style:min-height={ready ? undefined : '100vh'}>
  {@render children()}
</main>

{#if ready}
  <Days {dates} />
{/if}
