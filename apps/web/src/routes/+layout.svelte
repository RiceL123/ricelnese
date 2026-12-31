<script lang="ts">
  import '../app.css'
  import { resolve } from '$app/paths'
  import type { LayoutProps } from './$types'

  let { children }: LayoutProps = $props()
</script>

{@render children()}

<footer>
  <hr />
  <p><a href={resolve('/about')}>About</a>, <a href="https://github.com/RiceL123/ricelnese">source code</a></p>
</footer>
