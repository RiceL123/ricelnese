<script lang="ts">
  import Days from '#lib/Days.svelte'
  import { Player, setPlayer } from '#lib/player.svelte.ts'
  import { playableDates } from '@ricelnese/core'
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
  <Days {dates} />
{/if}
