<script lang="ts">
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import { media } from '#lib/media.ts'
  import { getPlayer } from '#lib/player.svelte.ts'
  import Preview from '#lib/Preview.svelte'
  import Puzzle from '#lib/Puzzle.svelte'
  import type { PageProps } from './$types'

  let { data }: PageProps = $props()

  const player = getPlayer()
  const home = $derived(new URL(`${resolve('/(game)').replace(/\/$/, '')}/`, page.url.href).href)
</script>

<!-- The days read almost the same, and the home page moves on to one of them, so search engines get only the home page. -->
<Preview
  title="ricelnese {data.date}: a daily Mandarin listening game"
  headline="ricelnese {data.date}: what does this line mean?"
  canonical={home}
  image={media(data.clip.id, 'jpg')}
  video={{ src: media(data.clip.id, 'mp4'), ...data.size }}
/>

<h2>Clip for {data.date}</h2>
<!-- At midnight the open puzzle stays, with a link to the new one. -->
<p role="status">
  {#if player.today && player.today !== data.date}<a href={resolve('/(game)')}>Play today's clip</a>{/if}
</p>
<!-- Another day starts afresh: its own video, text field and messages. -->
{#key data.date}
  <Puzzle {...data} />
{/key}
