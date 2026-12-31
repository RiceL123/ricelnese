<script lang="ts">
  import { goto } from '$app/navigation'
  import { resolve } from '$app/paths'
  import { media } from '#lib/media.ts'
  import Preview from '#lib/Preview.svelte'
  import { today } from '@ricelnese/core'
  import { onMount } from 'svelte'
  import type { PageProps } from './$types'

  let { data }: PageProps = $props()

  // Pages are built ahead, and only the browser knows which day it is where the player lives.
  onMount(() => {
    // Links used to be <base>#YYYY-MM-DD.
    const old = location.hash.match(/^#(\d{4}-\d{2}-\d{2})$/)?.[1]
    goto(resolve('/(game)/[date=date]', { date: old ?? today() }), { replace: true })
  })
</script>

<!-- No video here: Discord leaves out the description of a link that has one. -->
<Preview
  title="ricelnese: a daily Mandarin listening game"
  description="Practise your Mandarin listening with real Chinese shows, games and songs. Each day has a short clip: hear one line and type what it means in English. You get five guesses, and each miss unlocks a hint. Free, with no sign-up."
  image={media(data.clipId, 'jpg')}
/>

<p>Opening today's clip...</p>
