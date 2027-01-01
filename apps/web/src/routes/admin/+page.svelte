<script lang="ts">
  import { resolve } from '$app/paths'
  import { media } from '#lib/media.ts'
  import { tagsOf } from '@ricelnese/clips/titles'
  import { today, type Clip } from '@ricelnese/core'
  import type { PageProps } from './$types'

  let { data }: PageProps = $props()

  type Group = keyof ReturnType<typeof tagsOf>
  const GROUPS: Group[] = ['Type', 'Title', 'Genre', 'Tag', 'Creator', 'Studio', 'Year']

  const now = today()

  let search = $state('')
  /** The chosen name in each group, such as Genre: Comedy. */
  let chosen = $state<Partial<Record<Group, string>>>({})
  let copied = $state('')

  const tagged = $derived(data.clips.map((clip) => ({ clip, tags: tagsOf(clip) })))
  const namesIn = (group: Group) => [...new Set(tagged.flatMap(({ tags }) => tags[group]))].sort((a, b) => a.localeCompare(b))
  const found = $derived(
    tagged
      .filter(({ clip: c, tags }) => GROUPS.every((group) => !chosen[group] || tags[group].includes(chosen[group])) && JSON.stringify([c.id, c.date, c.source, c.context, c.hanzi, c.translation, tags]).toLowerCase().includes(search.trim().toLowerCase()))
      .map(({ clip }) => clip),
  )
  const upcoming = $derived(found.filter((c) => c.date > now))
  const past = $derived(found.filter((c) => c.date <= now).reverse())

  const tagLine = (clip: Clip) => {
    const { Type, Creator, Studio, Genre, Tag, Year } = tagsOf(clip)
    return [Type, Genre, Tag, Creator, Studio, Year].map((names) => names.join(', ')).filter(Boolean).join('. ')
  }

  const original = ({ url, start }: Clip['source']) => `${url}${url.includes('?') ? '&' : '?'}t=${Math.floor(start)}`

  async function copy(clip: Clip) {
    try {
      await navigator.clipboard.writeText(JSON.stringify(clip, null, 2))
      copied = `Copied ${clip.id}.`
    } catch {
      copied = 'Your browser did not allow copying. Download all details instead.'
    }
  }
</script>

{#snippet list(title: string, some: Clip[])}
  <h2>{title} ({some.length})</h2>
  {#each some as c (c.id)}
    <details>
      <summary>{c.date}: {c.source.title}, <span lang={c.language}>{c.hanzi}</span></summary>
      <p><a href={resolve('/(game)/[date=date]', { date: c.date })}><span aria-hidden="true">▶</span> Play this day</a></p>
      <!-- svelte-ignore a11y_media_has_caption -->
      <video src={media(c.id, 'mp4')} poster={media(c.id, 'jpg')} preload="none" controls></video>
      <p>{c.pinyin}<br />{c.translation}</p>
      <p>{c.context}</p>
      <p>
        {c.source.title} (<span lang={c.language}>{c.source.titleZh}</span>){c.source.character ? `, ${c.source.character}` : ''}<br />
        {tagLine(c)}<br />
        <a href={original(c.source)} target="_blank" rel="noreferrer">Original video</a>, {c.source.start} to {c.source.end} seconds
      </p>
      <p>Words:</p>
      <ul>
        {#each c.words as word, i (word)}
          <li><span lang={c.language}>{word.hanzi}</span> {word.pinyin}: {word.gloss}{i === c.hardest ? ' (hardest)' : ''}</li>
        {/each}
      </ul>
      <p>A right answer has all of these:</p>
      <ul>
        {#each c.chunks as chunk (chunk)}<li>{chunk.meaning}: {chunk.accept.join(', ')}</li>{/each}
      </ul>
      <p>
        <button type="button" onclick={() => copy(c)}>Copy details</button>
        <a href={media(c.id, 'mp4')} download>Download clip</a>
      </p>
    </details>
  {:else}
    <p>None.</p>
  {/each}
{/snippet}

<svelte:head>
  <title>ricelnese clips</title>
  <meta name="description" content="Every ricelnese clip with its answer, days to come included." />
  <meta name="robots" content="noindex" />
</svelte:head>

<main>
  <h1><a href={resolve('/(game)')}>ricelnese</a> clips</h1>
  <p>Every clip with its answer, days to come included. <a href={resolve('/(game)')}>Back to the game</a></p>
  <p><label>Search <input type="search" bind:value={search} /></label></p>
  <div class="filters">
    {#each GROUPS as group (group)}
      <label>
        {group}
        <select bind:value={() => chosen[group] ?? '', (name) => (chosen[group] = name)}>
          <option value="">all</option>
          {#each namesIn(group) as name (name)}<option>{name}</option>{/each}
        </select>
      </label>
    {/each}
  </div>
  <p><button type="button" onclick={() => { chosen = {}; search = '' }}>Clear filters</button></p>
  <p><a href={resolve('/admin/clips.json')} download="ricelnese-clips.json">Download all details</a></p>
  <p role="status">{copied}</p>

  {@render list('Days to come', upcoming)}
  {@render list('Today and before', past)}
</main>
