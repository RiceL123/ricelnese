<script lang="ts">
  import { resolve } from '$app/paths'
  import { tagsOf } from '@ricelnese/clips/titles'
  import { today, type Clip } from '@ricelnese/core'
  import type { PageProps } from './$types'
  import ClipDetails from './ClipDetails.svelte'

  let { data }: PageProps = $props()

  type Group = keyof ReturnType<typeof tagsOf>
  const GROUPS: Group[] = ['Type', 'Title', 'Genre', 'Tag', 'Creator', 'Studio', 'Year']

  const now = today()

  let search = $state('')
  /** The chosen name in each group, such as Genre: Comedy. */
  let chosen = $state<Partial<Record<Group, string>>>({})
  let copied = $state('')

  const tagged = $derived(
    data.clips.map((clip) => {
      const tags = tagsOf(clip)
      const { id, date, source, context, hanzi, translation } = clip
      return { clip, tags, text: JSON.stringify([id, date, source, context, hanzi, translation, tags]).toLowerCase() }
    }),
  )
  const wanted = $derived(search.trim().toLowerCase())
  const namesIn = (group: Group) => [...new Set(tagged.flatMap(({ tags }) => tags[group]))].sort((a, b) => a.localeCompare(b))
  const found = $derived(
    tagged
      .filter(({ tags, text }) => text.includes(wanted) && GROUPS.every((group) => !chosen[group] || tags[group].includes(chosen[group])))
      .map(({ clip }) => clip),
  )
  const upcoming = $derived(found.filter((c) => c.date > now))
  const past = $derived(found.filter((c) => c.date <= now).reverse())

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
    <ClipDetails clip={c} oncopy={() => copy(c)} />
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
