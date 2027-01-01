<script lang="ts">
  import { resolve } from '$app/paths'
  import { media } from '#lib/media.ts'
  import { tagsOf } from '@ricelnese/clips/titles'
  import type { Clip } from '@ricelnese/core'

  interface Props {
    clip: Clip
    oncopy: () => void
  }
  let { clip, oncopy }: Props = $props()

  /** A closed clip is only its summary, which keeps the search of hundreds of clips fast. */
  let open = $state(false)

  const tagLine = (clip: Clip) => {
    const { Type, Creator, Studio, Genre, Tag, Year } = tagsOf(clip)
    return [Type, Genre, Tag, Creator, Studio, Year].map((names) => names.join(', ')).filter(Boolean).join('. ')
  }

  const original = ({ url, start }: Clip['source']) => `${url}${url.includes('?') ? '&' : '?'}t=${Math.floor(start)}`
</script>

<details bind:open>
  <summary>{clip.date}: {clip.source.title}, <span lang={clip.language}>{clip.hanzi}</span></summary>
  {#if open}
    <p><a href={resolve('/(game)/[date=date]', { date: clip.date })}><span aria-hidden="true">▶</span> Play this day</a></p>
    <!-- svelte-ignore a11y_media_has_caption -->
    <video src={media(clip.id, 'mp4')} poster={media(clip.id, 'jpg')} preload="none" controls></video>
    <p>{clip.pinyin}<br />{clip.translation}</p>
    <p>{clip.context}</p>
    <p>
      {clip.source.title} (<span lang={clip.language}>{clip.source.titleZh}</span>){clip.source.character ? `, ${clip.source.character}` : ''}<br />
      {tagLine(clip)}<br />
      <a href={original(clip.source)} target="_blank" rel="noreferrer">Original video</a>, {clip.source.start} to {clip.source.end} seconds
    </p>
    <p>Words:</p>
    <ul>
      {#each clip.words as word, i (word)}
        <li><span lang={clip.language}>{word.hanzi}</span> {word.pinyin}: {word.gloss}{i === clip.hardest ? ' (hardest)' : ''}</li>
      {/each}
    </ul>
    <p>A right answer has all of these:</p>
    <ul>
      {#each clip.chunks as chunk (chunk)}<li>{chunk.meaning}: {chunk.accept.join(', ')}</li>{/each}
    </ul>
    <p>
      <button type="button" onclick={oncopy}>Copy details</button>
      <a href={media(clip.id, 'mp4')} download>Download clip</a>
    </p>
  {/if}
</details>
