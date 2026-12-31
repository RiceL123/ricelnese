<script lang="ts">
  import { MAX_GUESSES, feedback, guess, hints, newGame, status, today, type Clip } from '@ricelnese/core'
  import { tick } from 'svelte'
  import Result from './Result.svelte'
  import { media } from './media.ts'
  import { getPlayer } from './player.svelte.ts'

  interface Props {
    date: string
    clip: Clip
    /** The answers to choose from in the bonus round. */
    titles: string[]
    /** Of the video, so that the page does not jump when it loads. */
    size: { width: number; height: number }
  }
  let { date, clip, titles, size }: Props = $props()

  const player = getPlayer()

  let video = $state<HTMLVideoElement>()
  let result = $state<Result>()
  let slow = $state(false)
  let failed = $state(false)
  let text = $state('')
  let message = $state('')

  // A saved game on another clip is from before this day got its own.
  const saved = $derived(player.plays[date])
  const isCurrent = $derived(saved?.game.clipId === clip.id && saved.game.guesses.every((g) => g.hits.length === clip.chunks.length))
  const play = $derived(saved && isCurrent ? saved : { game: newGame(clip) })
  const game = $derived(play.game)
  const over = $derived(status(game) !== 'playing')
  const left = $derived(MAX_GUESSES - game.guesses.length)
  const unlocked = $derived(hints(clip, over ? MAX_GUESSES : game.guesses.length))
  const slowHint = $derived(unlocked.find((h) => h.kind === 'slow'))
  const textHints = $derived(unlocked.filter((h) => h.kind !== 'slow'))

  const HINT_NAMES = { slow: 'slow playback', pinyin: 'pinyin', hanzi: 'characters', gloss: 'hardest word' }

  /** Loading a video resets its rate to the default one, so this sets both. */
  const atRate = (rate: number) => (video: HTMLVideoElement) => {
    video.defaultPlaybackRate = video.playbackRate = rate
  }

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
    player.save(date, { ...play, game: next, onDay: outcome === 'won' && today() <= date })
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
  {@attach atRate(slow && slowHint ? slowHint.rate : 1)}
  src={media(clip.id, 'mp4')}
  width={size.width}
  height={size.height}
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

<!-- Which guesses were made is only known in the browser. -->
{#if player.today}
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
      {#each game.guesses as g (g)}
        <li>{g.text}<br />{feedback(clip, g.hits)}</li>
      {/each}
    </ol>
  {/if}

  {#if over}
    <Result bind:this={result} {date} {clip} {titles} {play} />
  {/if}
{/if}
