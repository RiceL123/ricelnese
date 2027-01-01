<script lang="ts">
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
</script>

<svelte:head>
  <title>ricelnese</title>
</svelte:head>

<main>
  <h1><a href={resolve('/(game)')}>ricelnese</a></h1>
  <p>{page.status === 404 ? 'There is no clip here.' : 'This page could not be loaded.'}</p>
  <p><a href={resolve('/(game)')}>Play today's clip</a></p>
</main>
