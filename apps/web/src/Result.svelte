<script lang="ts">
  import { clips } from '@ricelnese/clips'
  import { MAX_GUESSES, share, status, type Clip } from '@ricelnese/core'
  import { tick } from 'svelte'
  import { save, type Play } from './store.svelte.ts'

  let { date, clip, play }: { date: string; clip: Clip; play: Play } = $props()

  let heading: HTMLElement
  let source = $state<HTMLElement>()
  let copied = $state('')
  let fallback = $state('')

  const TITLES = [...new Set(clips.map((c) => c.source.title))].sort()

  const sourceUrl = $derived.by(() => {
    const url = new URL(clip.source.url)
    url.searchParams.set('t', String(Math.floor(clip.source.start)))
    return url.href
  })

  export function focus() {
    heading.focus()
  }

  async function answer(title: string) {
    save(date, { ...play, bonus: title })
    await tick()
    source?.focus()
  }

  async function copy() {
    const text = share(date, play.game, `${location.origin}${import.meta.env.BASE_URL}#${date}`)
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
  {status(play.game) === 'won' ? `You got it in ${play.game.guesses.length} of ${MAX_GUESSES}` : 'Out of guesses'}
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
  {#each clip.words as word, i (i)}
    <li><span lang="zh-CN">{word.hanzi}</span> (<span lang="zh-Latn">{word.pinyin}</span>): {word.gloss}</li>
  {/each}
</ul>

{#if play.bonus}
  <h4 bind:this={source} tabindex="-1">
    Bonus: {play.bonus === clip.source.title ? 'correct' : `not ${play.bonus}`}
  </h4>
  <p>
    From <a href={sourceUrl} target="_blank" rel="noreferrer">{clip.source.title}</a>
    (<span lang="zh-CN">{clip.source.titleZh}</span>){#if clip.source.character}, said by {clip.source.character}{/if}.
  </p>
{:else}
  <fieldset>
    <legend>Bonus: where is it from? You have one guess.</legend>
    {#each TITLES as title (title)}
      <button type="button" onclick={() => answer(title)}>{title}</button>{' '}
    {/each}
  </fieldset>
{/if}

<p><button type="button" onclick={copy}>Copy result</button> <span role="status">{copied}</span></p>
{#if fallback}
  <textarea readonly rows="8" aria-label="Result to copy" onfocus={(e) => e.currentTarget.select()}>{fallback}</textarea>
{/if}
