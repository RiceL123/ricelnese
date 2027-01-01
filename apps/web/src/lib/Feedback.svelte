<script lang="ts">
  import { parts, score, type Clip } from '@ricelnese/core'

  interface Props {
    clip: Pick<Clip, 'chunks'>
    hits: boolean[]
    /** The guess, if it is not in a box next to this. */
    text?: string
  }
  let { clip, hits, text }: Props = $props()
</script>

<p>{text ? `"${text}": ` : ''}{score(hits)}</p>
<ul class="parts">
  {#each parts(clip, hits) as part (part)}<li>{part}</li>{/each}
</ul>
