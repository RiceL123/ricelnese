<script lang="ts">
  import { MAX_GUESSES, feedback, guess, hints, newGame, status, today, type Clip } from '@ricelnese/core'
  import { tick } from 'svelte'
  import Result from './Result.svelte'
  import { save, store } from './store.svelte.ts'

  let { date, clip }: { date: string; clip: Clip } = $props()

  let video = $state<HTMLVideoElement>()
  let result = $state<Result>()
  let slow = $state(false)
  let failed = $state(false)
  let text = $state('')
  let message = $state('')

  const play = $derived(store.plays[date] ?? { game: newGame(clip) })
  const game = $derived(play.game)
  const over = $derived(status(game) !== 'playing')
  const left = $derived(MAX_GUESSES - game.guesses.length)
  const unlocked = $derived(hints(clip, over ? MAX_GUESSES : game.guesses.length))
  const slowHint = $derived(unlocked.find((h) => h.kind === 'slow'))
  const textHints = $derived(unlocked.filter((h) => h.kind !== 'slow'))

  const HINT_NAMES = { slow: 'slow playback', pinyin: 'pinyin', hanzi: 'characters', gloss: 'hardest word' }

  $effect(() => {
    if (!video) return
    video.preservesPitch = true
    // Loading resets the rate to the default one, so set both.
    video.defaultPlaybackRate = video.playbackRate = slow && slowHint ? slowHint.rate : 1
  })

  function replay() {
    if (!video) return
    video.currentTime = 0
    video.play().catch(() => {}) // A clip that cannot load is reported by onerror.
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    const next = guess(clip, game, text)
    if (next === game) {
      message = 'Type at least one English word.'
      return
    }
    const outcome = status(next)
    save(date, { ...play, game: next, onDay: outcome === 'won' && today() === date })
    text = ''
    if (outcome === 'playing') {
      const hint = hints(clip, next.guesses.length).at(-1)!
      message = `${feedback(clip, next.guesses.at(-1)!.hits)}. New hint: ${HINT_NAMES[hint.kind]}.`
    } else {
      message = ''
      await tick()
      result?.focus()
    }
  }
</script>

<!-- svelte-ignore a11y_media_has_caption (captions would give the answer away) -->
<video
  bind:this={video}
  src="{import.meta.env.BASE_URL}clips/{clip.id}.mp4"
  controls
  playsinline
  preload="auto"
  aria-label="Clip for {date}"
  onerror={() => (failed = true)}
></video>
{#if failed}<p role="alert">The clip could not be loaded. Reload the page to try again.</p>{/if}
<p>
  <button type="button" onclick={replay}>Play from the start</button>
  {#if slowHint}
    <label><input type="checkbox" bind:checked={slow} /> Play slowly ({slowHint.rate}x)</label>
  {/if}
</p>

{#if !over}
  <form onsubmit={submit}>
    <label for="guess">What does the line mean?</label>
    <input id="guess" bind:value={text} required autocomplete="off" enterkeyhint="go" />
    <button>Guess</button>
  </form>
  <p>Guesses left: {left}</p>
{/if}
<p role="status">{message}</p>

{#if !over && textHints.length}
  <h3>Hints</h3>
  <ul>
    {#each textHints as hint (hint.kind)}
      <li>
        {HINT_NAMES[hint.kind]}: <span lang={hint.kind === 'pinyin' ? 'zh-Latn' : 'zh-CN'}>{hint.text}</span>
      </li>
    {/each}
  </ul>
{/if}

{#if game.guesses.length}
  <h3>Your guesses</h3>
  <ol>
    {#each game.guesses as g, i (i)}
      <li>{g.text}<br />{feedback(clip, g.hits)}</li>
    {/each}
  </ol>
{/if}

{#if over}
  <Result bind:this={result} {date} {clip} {play} />
{/if}
