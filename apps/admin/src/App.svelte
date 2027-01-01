<script lang="ts">
  import { grade, type Clip } from '@ricelnese/core'
  import { onMount } from 'svelte'
  import type { Draft } from '../server/draft.ts'
  import type { Draft as Submitted, Verdict } from '../server/drafts.ts'
  import type { Cue, Video } from '../server/video.ts'
  import { call } from './call.ts'

  interface ChunkForm {
    meaning: string
    accept: string
  }

  const blank = () => ({
    id: '', date: '', title: '', titleZh: '', kind: 'show' as Clip['source']['kind'], character: '', song: false, url: '', context: '',
    hanzi: '', pinyin: '', translation: '', chunks: [] as ChunkForm[], words: '', hardest: 0,
  })

  let clips = $state<Clip[]>([])
  let nextDate = $state('')
  let editing = $state('')
  let form = $state(blank())

  let link = $state('')
  let video = $state<Video>()
  let player = $state<HTMLVideoElement>()
  let search = $state('')
  let start = $state(0)
  let end = $state(0)
  let percent = $state({ top: 0, right: 0, bottom: 0, left: 0 })
  let cutFile = $state('')
  let cutOf = $state('')

  let tests = $state<{ text: string; right: boolean }[]>([])
  let attempt = $state('')

  let busy = $state('')
  let error = $state('')
  let saved = $state('')
  let message = $state('')
  let submitted = $state<Submitted[]>([])
  let notes = $state<Record<string, string>>({})

  const cues = $derived((video?.cues ?? []).filter((c) => c.text.toLowerCase().includes(search.trim().toLowerCase())))
  const chinese = $derived(video?.language?.startsWith('zh') ?? false)
  const cutKey = $derived(JSON.stringify([video?.file, start, end, percent]))
  const stale = $derived(cutFile !== '' && cutOf !== cutKey)
  const words = $derived(
    form.words.split('\n').filter((l) => l.trim()).map((line) => {
      const [hanzi = '', pinyin = '', ...gloss] = line.split('|').map((s) => s.trim())
      return { hanzi, pinyin, gloss: gloss.join(' | ') }
    }),
  )
  const clip = $derived<Clip>({
    id: form.id.trim(),
    date: form.date,
    language: 'zh-CN',
    source: {
      title: form.title.trim(),
      titleZh: form.titleZh.trim(),
      kind: form.kind,
      ...(form.character.trim() && { character: form.character.trim() }),
      ...(form.song && { song: true }),
      url: form.url.trim(),
      start,
      end,
    },
    context: form.context.trim(),
    hanzi: form.hanzi.trim(),
    pinyin: form.pinyin.trim(),
    translation: form.translation.trim(),
    chunks: form.chunks.map((c) => ({
      meaning: c.meaning.trim(),
      accept: c.accept.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
    })),
    words,
    hardest: form.hardest,
  })

  const missed = (text: string) => {
    const hits = grade(clip, text)
    return clip.chunks.filter((_, i) => !hits[i]).map((c) => c.meaning)
  }
  const verdict = (text: string) => {
    const m = missed(text)
    return !clip.chunks.length ? 'nothing to grade yet' : m.length ? `misses ${m.join(', ')}` : 'wins'
  }
  const failing = $derived(tests.filter((t) => (missed(t.text).length === 0) !== t.right).length)

  async function run(name: string, work: () => Promise<void>) {
    if (busy) return
    busy = name
    error = ''
    try {
      await work()
    } catch (e) {
      error = (e as Error).message
    }
    busy = ''
  }

  async function load() {
    const list = await call<{ clips: Clip[]; nextDate: string }>('clips', {})
    clips = list.clips
    nextDate = list.nextDate
    submitted = await call<Submitted[]>('drafts', {})
  }
  onMount(() => run('Loading', async () => {
    await load()
    form.date = nextDate
  }))

  function reset() {
    editing = ''
    form = { ...blank(), date: nextDate }
    video = undefined
    link = search = cutFile = cutOf = attempt = error = ''
    start = end = 0
    percent = { top: 0, right: 0, bottom: 0, left: 0 }
    tests = []
  }

  function open(v: Video) {
    video = v
    form.url = v.url
    start = end = 0
    percent = { top: 0, right: 0, bottom: 0, left: 0 }
    cutFile = search = ''
  }

  const log = (line: string) => (busy = line)
  const fetchLink = () => run('Downloading', async () => open(await call<Video>('download', { url: link.trim() }, log)))
  const pickFile = (e: Event & { currentTarget: HTMLInputElement }) => {
    const file = e.currentTarget.files?.[0]
    if (file) run('Reading the file', async () => open(await call<Video>('upload', file)))
  }

  const round = (n: number) => Math.round(n * 100) / 100
  let stopAtEnd = false

  function pickCue(cue: Cue) {
    start = Math.max(0, round(cue.start - 0.15))
    end = round(cue.end + 0.15)
    if (chinese) form.hanzi = cue.text
    playRange()
  }
  function playRange() {
    if (!player) return
    player.currentTime = start
    stopAtEnd = true
    player.play().catch(() => {})
  }
  function watch() {
    if (player && stopAtEnd && player.currentTime >= end) {
      player.pause()
      stopAtEnd = false
    }
  }

  const cut = () => run('Cutting', async () => {
    const key = cutKey
    const p = percent
    const { file } = await call<{ file: string }>('cut', {
      file: video!.file, start, end,
      crop: { top: p.top / 100, right: p.right / 100, bottom: p.bottom / 100, left: p.left / 100 },
    })
    cutFile = file
    cutOf = key
  })

  const draft = () => run('Claude is drafting, this takes up to a minute', async () => {
    const source = [form.title, form.titleZh, form.character].filter(Boolean).join(', ')
    const d = await call<Draft>('draft', { hanzi: form.hanzi, source, context: form.context })
    form.hanzi = d.hanzi
    form.pinyin = d.pinyin
    form.translation = d.translation
    form.chunks = d.chunks.map((c) => ({ meaning: c.meaning, accept: c.accept.join(', ') }))
    form.words = d.words.map((w) => `${w.hanzi} | ${w.pinyin} | ${w.gloss}`).join('\n')
    form.hardest = d.hardest
    tests = [...d.right.map((text) => ({ text, right: true })), ...d.wrong.map((text) => ({ text, right: false }))]
  })

  function edit(c: Clip) {
    reset()
    editing = c.id
    const { source, ...rest } = c
    form = {
      id: rest.id, date: rest.date, context: rest.context, hanzi: rest.hanzi, pinyin: rest.pinyin, translation: rest.translation, hardest: rest.hardest,
      title: source.title, titleZh: source.titleZh, kind: source.kind, character: source.character ?? '', song: !!source.song, url: source.url,
      chunks: rest.chunks.map((x) => ({ meaning: x.meaning, accept: x.accept.join(', ') })),
      words: rest.words.map((w) => `${w.hanzi} | ${w.pinyin} | ${w.gloss}`).join('\n'),
    }
    start = source.start
    end = source.end
    link = source.url
    saved = ''
  }

  const decide = (id: string, verdict: Verdict) => run('Saving the review', async () => {
    message = await call<string>('decide', { id, verdict, note: notes[id] ?? '' })
    delete notes[id]
    await load()
    if (!editing) form.date = nextDate
  })
  const publish = () => run('Testing and publishing', async () => {
    message = await call<string>('publish', {})
    saved = ''
  })

  const save = () => run('Saving', async () => {
    if (stale) throw new Error('The times or the crop changed. Cut the clip again.')
    await call('save', { clip, isNew: !editing, file: cutFile || undefined })
    const done = clip.id
    await load()
    reset()
    saved = done
  })
</script>

<h1>ricelnese admin</h1>
<p>Adds clips on this computer. Nothing is public until you publish.</p>
<p role="status">{busy ? `${busy}...` : ''}</p>
{#if error}<p role="alert"><strong>{error}</strong></p>{/if}
{#if saved}
  <p>Saved {saved}.</p>
{/if}
{#if message}<p>{message}</p>{/if}
<p><button type="button" onclick={publish} disabled={!!busy}>Publish saved and approved clips</button></p>

<h2>Drafts from agents</h2>
{#each submitted as { clip: c, by, evidence, state, reviews } (c.id)}
  <fieldset disabled={!!busy}>
    <legend>{c.id}, {state}</legend>
    <!-- svelte-ignore a11y_media_has_caption -->
    <video src="/drafts/{c.id}.mp4" controls onerror={(e) => {
      // A draft that changes only the text has no video of its own.
      const v = e.currentTarget as HTMLVideoElement
      if (v.src.includes('/drafts/')) v.src = `/${c.id}.mp4`
    }}></video>
    <p lang="zh-CN">{c.hanzi}</p>
    <p>{c.pinyin}<br />{c.translation}</p>
    <p>{c.context}</p>
    <p>{c.source.title} ({c.source.titleZh}){c.source.character ? `, ${c.source.character}` : ''}.
      <a href={c.source.url} target="_blank">Original video</a>, {c.source.start} to {c.source.end} s</p>
    <ul>{#each c.chunks as chunk (chunk)}<li>{chunk.meaning}: {chunk.accept.join(', ')}</li>{/each}</ul>
    <p>Made by {by}. {evidence}</p>
    {#each reviews as review (review)}<p>{review.by}: {review.verdict}. {review.note}</p>{/each}
    <label>Note, needed unless you approve <textarea rows="2" bind:value={notes[c.id]}></textarea></label>
    <p>
      <button type="button" onclick={() => decide(c.id, 'approve')} disabled={state !== 'waiting'}>Approve</button>
      <button type="button" onclick={() => decide(c.id, 'request changes')}>Ask for changes</button>
      <button type="button" onclick={() => decide(c.id, 'reject')}>Reject and delete</button>
    </p>
  </fieldset>
{:else}
  <p>None waiting.</p>
{/each}

<h2>{editing ? `Editing ${editing}` : 'New clip'}</h2>
{#if editing}<p><button type="button" onclick={reset}>Make a new clip instead</button></p>{/if}

<fieldset disabled={!!busy}>
  <legend>1. Video</legend>
  {#if editing && !video}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video src="/{editing}.mp4" controls></video>
    <p>To replace this video, load the source again. To change only the text, skip to step 3.</p>
  {/if}
  <form onsubmit={(e) => { e.preventDefault(); fetchLink() }}>
    <label>Link, from YouTube or anywhere yt-dlp supports <input class="wide" type="url" bind:value={link} required /></label>
    <button>Load</button>
  </form>
  <label>Or a file <input type="file" accept="video/*,.mkv" onchange={pickFile} /></label>
</fieldset>

{#if video}
  <fieldset disabled={!!busy}>
    <legend>2. Cut</legend>
    <p>{video.title}</p>
    <div class="stage">
      <!-- svelte-ignore a11y_media_has_caption -->
      <video bind:this={player} src="/cache/{video.file}" controls ontimeupdate={watch}></video>
      <div style:inset="0 0 auto 0" style:height="{percent.top}%"></div>
      <div style:inset="auto 0 0 0" style:height="{percent.bottom}%"></div>
      <div style:inset="0 auto 0 0" style:width="{percent.left}%"></div>
      <div style:inset="0 0 0 auto" style:width="{percent.right}%"></div>
    </div>
    {#if video.cues.length}
      <p>
        {chinese ? 'Click a line to use it. Check it by ear, as subtitles can differ from the speech.' : 'Only English subtitles were found. They set the times, and you type the Chinese yourself.'}
      </p>
      <label>Search the subtitles <input class="wide" type="search" bind:value={search} /></label>
      <div class="scroll">
        {#each cues as cue (cue)}
          <button type="button" onclick={() => pickCue(cue)}>{cue.start.toFixed(1)} {cue.text}</button>
        {/each}
      </div>
    {:else}
      <p>No subtitles were found, so set the times and type the line yourself.</p>
    {/if}
    <p>
      <label class="inline">Start <input type="number" step="0.05" min="0" bind:value={start} /></label>
      <button type="button" onclick={() => (start = round(player!.currentTime))}>Start here</button>
    </p>
    <p>
      <label class="inline">End <input type="number" step="0.05" min="0" bind:value={end} /></label>
      <button type="button" onclick={() => (end = round(player!.currentTime))}>End here</button>
    </p>
    <p>{round(end - start)} seconds <button type="button" onclick={playRange}>Play this part</button></p>
    <p>Crop off burned-in subtitles, in percent:</p>
    {#each ['top', 'bottom', 'left', 'right'] as const as side (side)}
      <label class="inline">{side} <input type="number" min="0" max="90" bind:value={percent[side]} /></label>
    {/each}
    <p><button type="button" onclick={cut}>Cut</button></p>
    {#if cutFile}
      <p>{stale ? 'The times or the crop changed. Cut again.' : 'This is the clip players get:'}</p>
      <!-- svelte-ignore a11y_media_has_caption -->
      <video src="/cache/{cutFile}" controls></video>
    {/if}
  </fieldset>
{/if}

<fieldset disabled={!!busy}>
  <legend>3. Text</legend>
  <label>Title in English <input class="wide" bind:value={form.title} list="titles" /></label>
  <datalist id="titles">{#each new Set(clips.map((c) => c.source.title)) as t (t)}<option value={t}></option>{/each}</datalist>
  <label>Title in Chinese <input class="wide" lang="zh-CN" bind:value={form.titleZh} /></label>
  <label>Character, if you like <input class="wide" bind:value={form.character} /></label>
  <label>Source link, for players to watch more <input class="wide" type="url" bind:value={form.url} /></label>
  <label>Kind <select bind:value={form.kind}><option>show</option><option>game</option><option>movie</option><option>meme</option></select></label>
  <label><input type="checkbox" bind:checked={form.song} /> The line is sung</label>
  <label>The line <input class="wide" lang="zh-CN" bind:value={form.hanzi} /></label>
  <label>The scene in a sentence: who, from what (year), doing what. Players see it with the answer <textarea rows="2" bind:value={form.context}></textarea></label>
  <p><button type="button" onclick={draft} disabled={!form.hanzi.trim()}>Draft the rest with Claude</button></p>
  <label>Pinyin <input class="wide" bind:value={form.pinyin} /></label>
  <label>Translation <input class="wide" bind:value={form.translation} /></label>
  {#each form.chunks as chunk, i (chunk)}
    <fieldset>
      <legend>Idea {i + 1}</legend>
      <label>Name <input class="wide" bind:value={chunk.meaning} /></label>
      <label>Phrases to accept, with commas between <textarea rows="4" bind:value={chunk.accept}></textarea></label>
      <button type="button" onclick={() => form.chunks.splice(i, 1)}>Remove idea {i + 1}</button>
    </fieldset>
  {/each}
  <p><button type="button" onclick={() => form.chunks.push({ meaning: '', accept: '' })}>Add an idea</button></p>
  <label>Words, one per line: characters | pinyin | meaning <textarea rows="7" bind:value={form.words}></textarea></label>
  <label>
    Hardest word, for the last hint
    <select bind:value={form.hardest}>{#each words as w, i (i)}<option value={i}>{w.hanzi}</option>{/each}</select>
  </label>
</fieldset>

<fieldset disabled={!!busy}>
  <legend>4. Try the grading</legend>
  <label>A guess <input class="wide" bind:value={attempt} /></label>
  <p role="status">{attempt.trim() ? verdict(attempt) : ''}</p>
  {#if tests.length}
    <p>{failing ? `${failing} of these are graded wrongly. Change the phrases above.` : 'These are all graded as they should be.'}</p>
    <ul>
      {#each tests as t (t)}
        <li>
          {#if (missed(t.text).length === 0) !== t.right}<strong>Wrongly graded:</strong>{/if}
          "{t.text}" should {t.right ? 'win' : 'not win'}: {verdict(t.text)}
        </li>
      {/each}
    </ul>
  {/if}
</fieldset>

<fieldset disabled={!!busy}>
  <legend>5. Save</legend>
  <label>Id, also the file name <input bind:value={form.id} disabled={!!editing} /></label>
  <label>Day it runs <input type="date" bind:value={form.date} /></label>
  <button type="button" onclick={save}>Save</button>
</fieldset>

<h2>Clips</h2>
<ul>
  {#each clips as c (c.id)}
    <li>{c.date} {c.source.title}: <span lang="zh-CN">{c.hanzi}</span> <button type="button" onclick={() => edit(c)}>Edit</button>
      <a href="https://ricel123.github.io/ricelnese/{c.date}" target="_blank"><span aria-hidden="true">▶</span> Play this day</a></li>
  {/each}
</ul>
