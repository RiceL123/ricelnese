<script lang="ts">
  import { page } from '$app/state'
  import { MAX_GUESSES, share, status, type Clip, type Game } from '@ricelnese/core'

  interface Props {
    date: string
    clip: Clip
    game: Game
    /** Only the real game can be shared. */
    isPractice: boolean
  }
  let { date, clip, game, isPractice }: Props = $props()

  let heading: HTMLElement
  let copied = $state('')
  let fallback = $state('')

  const sourceUrl = $derived.by(() => {
    const url = new URL(clip.source.url)
    url.searchParams.set('t', String(Math.floor(clip.source.start)))
    return url.href
  })
  const site = $derived(/(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(clip.source.url).hostname) ? ' on YouTube' : '')
  const time = $derived(
    `${Math.floor(clip.source.start / 60)}:${String(Math.floor(clip.source.start % 60)).padStart(2, '0')}`,
  )

  export function focus() {
    heading.focus()
  }

  async function copy() {
    const text = share(date, game, page.url.origin + page.url.pathname)
    try {
      await navigator.clipboard.writeText(text)
      copied = 'Copied.'
      fallback = ''
    } catch {
      copied = 'Could not copy. Copy the text below instead.'
      fallback = text
    }
  }
</script>

<h3 bind:this={heading} tabindex="-1">
  {status(game) === 'won' ? `You got it in ${game.guesses.length} of ${MAX_GUESSES}` : game.gaveUp ? 'You gave up' : 'Out of guesses'}
</h3>
<dl>
  <dt>Line</dt>
  <dd lang="zh-CN">{clip.hanzi}</dd>
  <dt>Pinyin</dt>
  <dd lang="zh-Latn">{clip.pinyin}</dd>
  <dt>Translation</dt>
  <dd>{clip.translation}</dd>
</dl>
<h4>Words</h4>
<ul>
  {#each clip.words as word (word)}
    <li><span lang="zh-CN">{word.hanzi}</span> (<span lang="zh-Latn">{word.pinyin}</span>): {word.gloss}</li>
  {/each}
</ul>

<h4>Where it is from</h4>
<p>{clip.source.title} (<span lang="zh-CN">{clip.source.titleZh}</span>)</p>
<p>{clip.context}</p>
<p><a href={sourceUrl} target="_blank" rel="noreferrer">Watch the original video{site}, from {time}</a></p>

{#if !isPractice}
  <p><button type="button" onclick={copy}>Copy result</button> <span role="status">{copied}</span></p>
  {#if fallback}
    <textarea readonly rows="8" aria-label="Result to copy" onfocus={(e) => e.currentTarget.select()}>{fallback}</textarea>
  {/if}
{/if}
