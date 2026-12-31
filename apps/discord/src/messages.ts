import { START, clips } from '@ricelnese/clips'
import {
  MAX_GUESSES,
  clipFor,
  feedback,
  hints,
  isPlayable,
  playableDates,
  share,
  status,
  today,
  type Clip,
  type Game,
  type Hint,
} from '@ricelnese/core'
import {
  ButtonStyle,
  ComponentType,
  TextInputStyle,
  type APIActionRowComponent,
  type APIButtonComponent,
  type APIModalInteractionResponseCallbackData,
} from 'discord-api-types/v10'

export interface Env {
  DISCORD_PUBLIC_KEY: string
  DISCORD_TOKEN?: string
  CHANNEL_ID?: string
  TIME_ZONE: string
  SITE_URL: string
}

export interface Message {
  content: string
  components: APIActionRowComponent<APIButtonComponent>[]
}

export const dates = (env: Env) => playableDates(START, today(env.TIME_ZONE))

export function clipOn(env: Env, date: string): Clip | undefined {
  return isPlayable(date, START, today(env.TIME_ZONE)) ? clipFor(clips, date) : undefined
}

/*
 * There is no database: buttons and modals carry the game in their custom_id, as `action:date:hits`.
 * `hits` has one base 36 bitmask for each guess, joined by dots.
 */
export function pack(action: string, date: string, game: Game): string {
  const masks = game.guesses.map((g) => g.hits.reduce((mask, hit, i) => mask + (hit ? 2 ** i : 0), 0).toString(36))
  return `${action}:${date}:${masks.join('.')}`
}

/** The guesses' texts are not kept, so they come back empty. */
export function unpack(clip: Clip, hits: string): Game {
  const guesses = hits
    .split('.')
    .filter(Boolean)
    .map((mask) => ({ text: '', hits: clip.chunks.map((_, i) => ((parseInt(mask, 36) >> i) & 1) === 1) }))
  return { clipId: clip.id, guesses }
}

const row = (...components: APIButtonComponent[]): APIActionRowComponent<APIButtonComponent> => ({
  type: ComponentType.ActionRow,
  components,
})

function guessButton(date: string, game: Game): APIButtonComponent {
  return {
    type: ComponentType.Button,
    style: ButtonStyle.Primary,
    label: 'Guess',
    custom_id: pack('guess', date, game),
  }
}

/** The public post. The clip is attached to it. */
export function dailyPost(env: Env, date: string): Message {
  return {
    content: `**ricelnese ${date}**\nListen to the line and guess what it means in English. You get ${MAX_GUESSES} guesses, and only you see them. Each miss unlocks a hint.`,
    components: [
      row(guessButton(date, { clipId: '', guesses: [] }), {
        type: ComponentType.Button,
        style: ButtonStyle.Link,
        label: 'Play on the website',
        url: `${env.SITE_URL}${date}/`,
      }),
    ],
  }
}

export function guessModal(date: string, game: Game): APIModalInteractionResponseCallbackData {
  return {
    custom_id: pack('guess', date, game),
    title: `Guess ${game.guesses.length + 1} of ${MAX_GUESSES}`,
    components: [
      {
        type: ComponentType.Label,
        label: 'What does the line mean in English?',
        component: { type: ComponentType.TextInput, custom_id: 'text', style: TextInputStyle.Short, max_length: 150 },
      },
    ],
  }
}

const GUESS_LINE = /^\d\. `/

/** The lines about earlier guesses, from the player's own message. */
export const guessLines = (content = '') => content.split('\n').filter((line) => GUESS_LINE.test(line))

function hintLine(hint: Hint, slowUrl: string): string {
  switch (hint.kind) {
    case 'slow':
      return `Slow audio: <${slowUrl}>`
    case 'pinyin':
      return `Pinyin: ${hint.text}`
    case 'hanzi':
      return `Characters: ${hint.text}`
    case 'gloss':
      return `Hardest word: ${hint.text}`
  }
}

function resultLines(clip: Clip): string[] {
  const { title, titleZh, url, start } = clip.source
  const link = new URL(url)
  link.searchParams.set('t', String(Math.floor(start)))
  return [
    `**${clip.hanzi}**`,
    clip.pinyin,
    clip.translation,
    '',
    ...clip.words.map((w) => `${w.hanzi} (${w.pinyin}): ${w.gloss}`),
    '',
    `From ${title} (${titleZh}): <${link}>`,
    clip.context,
  ]
}

/** The player's own message, after a guess. `earlier` are the lines about the guesses before it. */
export function gameMessage(clip: Clip, date: string, game: Game, earlier: string[], slowUrl: string): Message {
  const last = game.guesses.at(-1)!
  const n = game.guesses.length
  const lines = [...earlier, `${n}. \`${last.text.replace(/[`\s]+/g, ' ')}\` ${feedback(clip, last.hits)}`, '']
  const state = status(game)
  if (state === 'playing') {
    const left = MAX_GUESSES - n
    lines.push(`${left} ${left === 1 ? 'guess' : 'guesses'} left. Hints:`)
    lines.push(...hints(clip, n).map((hint) => hintLine(hint, slowUrl)))
  } else {
    lines.push(state === 'won' ? `Correct, ${n}/${MAX_GUESSES}.` : 'Out of guesses.', '', ...resultLines(clip))
  }
  const button: APIButtonComponent =
    state === 'playing'
      ? guessButton(date, game)
      : {
          type: ComponentType.Button,
          style: ButtonStyle.Secondary,
          label: 'Share result',
          custom_id: pack('share', date, game),
        }
  return { content: lines.join('\n').slice(0, 2000), components: [row(button)] }
}

export const shareText = (env: Env, date: string, game: Game) => share(date, game, `${env.SITE_URL}${date}/`)

export function slowPage(env: Env, date: string, clip: Clip): string {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="robots" content="noindex">
<title>ricelnese ${date}, slow</title>
<main>
<h1>Clip for ${date}, slow</h1>
<video aria-label="Clip for ${date} at 0.6 times the speed" src="${env.SITE_URL}clips/${clip.id}.mp4" controls playsinline style="max-width:100%"></video>
</main>
<script>
  const video = document.querySelector('video')
  video.defaultPlaybackRate = video.playbackRate = 0.6
</script>
</html>`
}
