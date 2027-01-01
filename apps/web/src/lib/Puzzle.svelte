<script lang="ts">
  import { MAX_GUESSES, giveUp, guess, hints, newGame, status, today, type Clip, type Game, type Hint } from '@ricelnese/core'
  import { page } from '$app/state'
  import { tick, untrack } from 'svelte'
  import Feedback from './Feedback.svelte'
  import Result from './Result.svelte'
  import { media } from './media.ts'
  import { getPlayer } from './player.svelte.ts'

  interface Props {
    date: string
    clip: Clip
    /** Of the video, so that the page does not jump when it loads. */
    size: { width: number; height: number }
  }
  let { date, clip, size }: Props = $props()

  const player = getPlayer()

  let video = $state<HTMLVideoElement>()
  let result = $state<Result>()
  let input = $state<HTMLInputElement>()
  let slow = $state(false)
  let failed = $state(false)
  let message = $state('')
  /** A game played again after the real one. It is never saved. */
  let practice = $state.raw(untrack(() => (page.state.practise ? newGame(clip) : undefined)))

  // A saved game on another clip is from before this day got its own.
  const saved = $derived(player.plays[date])
  const isCurrent = $derived(saved?.game.clipId === clip.id && saved.game.guesses.every((g) => g.hits.length === clip.chunks.length))
  const game = $derived(practice ?? (saved && isCurrent ? saved.game : newGame(clip)))
  const last = $derived(game.guesses.at(-1))
  // What is being typed. It starts from the last guess, so a miss can be edited.
  let text = $derived(last?.text ?? '')
  const over = $derived(status(game) !== 'playing')
  // The last guess of a running game is shown under the box instead.
  const listed = $derived(over ? game.guesses : game.guesses.slice(0, -1))
  const left = $derived(MAX_GUESSES - game.guesses.length)
  const allHints = $derived(hints(clip, MAX_GUESSES))
  const given = $derived(hints(clip, game.guesses.length - (status(game) === 'won' ? 1 : 0)))
  const notGiven = $derived(allHints.slice(given.length))
  const slowHint = $derived((over ? allHints : given).find((h) => h.kind === 'slow'))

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
    if (status(next) === 'playing') {
      keep(next)
      const hint = hints(clip, next.guesses.length).at(-1)!
      message = `New hint: ${HINT_NAMES[hint.kind]}.`
      replay()
    } else {
      await finish(next)
    }
  }

  function keep(next: Game) {
    if (practice) practice = next
    else if (status(next) === 'playing') player.save(date, { game: next })
    else player.save(date, { game: next, title: clip.source.title, onDay: status(next) === 'won' && today() <= date })
  }

  async function practise() {
    practice = newGame(clip)
    text = message = ''
    slow = false
    await tick()
    input?.focus()
    replay()
  }

  async function backToResult() {
    practice = undefined
    message = ''
    await tick()
    result?.focus()
  }

  async function finish(done: Game) {
    keep(done)
    message = ''
    await tick()
    result?.focus()
  }

  function stop() {
    if (confirm('Give up and see the answer?')) finish(giveUp(game))
  }
</script>

{#snippet hintList(title: string, some: Hint[])}
  {#if some.length}
    <h3>{title}</h3>
    <ul>
      {#each some as hint (hint.kind)}
        <li>
          {HINT_NAMES[hint.kind]}{#if hint.kind !== 'slow'}: <span lang={hint.kind === 'pinyin' ? 'zh-Latn' : 'zh-CN'}>{hint.text}</span>{/if}
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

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
  {#if practice}
    <p>
      This is practice, so your result and streak stay as they are.
      <button type="button" onclick={backToResult}>Back to your result</button>
    </p>
  {/if}
  {#if !over}
    <form onsubmit={submit}>
      <label for="guess">What does the line mean?</label>
      <input id="guess" bind:this={input} bind:value={text} required autocomplete="off" enterkeyhint="go" />
      <button>Guess</button>
      <button type="button" onclick={stop}>Give up</button>
    </form>
    <p>Guesses left: {left}</p>
  {/if}
  <div role="status">
    {#if !over && last}<Feedback {clip} hits={last.hits} text={last.text} />{/if}
    <p>{message}</p>
  </div>

  {#if !over}{@render hintList('Hints', given)}{/if}

  {#if listed.length}
    <h3>{over ? 'Your guesses' : 'Earlier guesses'}</h3>
    <ol>
      {#each listed as g (g)}
        <li><Feedback {clip} hits={g.hits} text={g.text} /></li>
      {/each}
    </ol>
  {/if}

  {#if over}
    <Result bind:this={result} {date} {clip} {game} isPractice={!!practice} />
    <p><button type="button" onclick={practise}>Practise again</button></p>
    {@render hintList('Hints you had', given)}
    {@render hintList('Hints you did not have', notGiven)}
  {/if}
{/if}
