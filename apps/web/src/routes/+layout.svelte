<script lang="ts">
  import '../app.css'
  import { resolve } from '$app/paths'
  import { page } from '$app/state'
  import type { LayoutProps } from './$types'

  let { children }: LayoutProps = $props()
</script>

<svelte:head>
  <!-- A full URL: a relative one would break when the home page moves on to today's. -->
  <link rel="alternate" type="application/rss+xml" title="ricelnese" href={new URL(resolve('/feed.xml'), page.url.href).href} />
</svelte:head>

{@render children()}

<footer>
  <hr />
  <p><a href={resolve('/(game)')}>Home</a>, <a href={resolve('/about')}>About</a>, <a href={resolve('/feed.xml')}>RSS feed</a>, <a href="https://github.com/RiceL123/ricelnese">source code</a></p>
</footer>
