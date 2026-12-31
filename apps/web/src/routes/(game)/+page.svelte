<script lang="ts">
  import { goto } from '$app/navigation'
  import { asset, resolve } from '$app/paths'
  import Preview from '#lib/Preview.svelte'
  import { today } from '@ricelnese/core'
  import { onMount } from 'svelte'

  // Pages are built ahead, and only the browser knows which day it is where the player lives.
  onMount(() => {
    // Links used to be <base>#YYYY-MM-DD.
    const old = location.hash.match(/^#(\d{4}-\d{2}-\d{2})$/)?.[1]
    goto(resolve('/(game)/[date=date]', { date: old ?? today() }), { replace: true })
  })
</script>

<Preview title="ricelnese: a daily Mandarin listening game" image={asset('preview.jpg')} />

<p>Opening today's clip...</p>
