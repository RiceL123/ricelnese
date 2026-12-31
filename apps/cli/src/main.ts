import { START, clips } from '@ricelnese/clips'
import {
  MAX_GUESSES,
  clipFor,
  feedback,
  guess,
  hints,
  newGame,
  playableDates,
  share,
  status,
  today,
  type Hint,
} from '@ricelnese/core'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { play, stop } from './player.ts'

const SITE = 'https://ricel123.github.io/ricelnese/'
const USAGE = `Usage: npm run play -- [date] [--print]

  date      a previous day, as YYYY-MM-DD
  --print   print the date and its links, and exit`

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

function args() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: { print: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
    })
  } catch (error) {
    return fail(`${(error as Error).message}\n\n${USAGE}`)
  }
}

const { values, positionals } = args()
if (values.help) {
  console.log(USAGE)
  process.exit()
}

const date = positionals[0] ?? today()
const found = playableDates(START, today()).includes(date) ? clipFor(clips, START, date) : undefined
const clip = found ?? fail(`There is no clip for ${date}. Days run from ${START} to ${today()}.`)
const page = `${SITE}#${date}`

if (values.print) {
  console.log(`ricelnese ${date}\n${page}\n${SITE}clips/${clip.id}.mp4`)
  process.exit()
}

const file = fileURLToPath(import.meta.resolve(`../../../packages/clips/media/${clip.id}.mp4`))

async function watch(rate = 1) {
  const link = () => console.log(`Watch the clip: ${page}`)
  // Piped input means a script or a test: do not open a window.
  if (process.stdin.isTTY) await play(file, rate, link)
  else link()
}

function hintText(hint: Hint): string {
  switch (hint.kind) {
    case 'slow':
      return 'type s to play it slowly'
    case 'pinyin':
      return `pinyin: ${hint.text}`
    case 'hanzi':
      return `characters: ${hint.text}`
    case 'gloss':
      return `hardest word: ${hint.text}`
  }
}

let game = newGame(clip)
const input = createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' })
const lines = input[Symbol.asyncIterator]() // Made before any await, so that no piped line is lost.
input.on('SIGINT', () => input.close())
process.on('exit', stop)

console.log(`ricelnese ${date}
Type what the line means in English. You get ${MAX_GUESSES} guesses, and each miss unlocks a hint.
r: replay, q: quit`)
await watch()
input.prompt()

for await (const line of lines) {
  const text = line.trim()
  const slow = hints(clip, game.guesses.length).find((hint) => hint.kind === 'slow')
  if (text === 'q') break
  if (text === 'r') await watch()
  else if (text === 's' && slow) await watch(slow.rate)
  else if (text === 's') console.log('Slow replay unlocks after a miss.')
  else {
    const next = guess(clip, game, text)
    if (next === game) console.log('Type at least one English word.')
    else {
      game = next
      console.log(feedback(clip, game.guesses.at(-1)!.hits))
      if (status(game) !== 'playing') break
      console.log(`Hint: ${hintText(hints(clip, game.guesses.length).at(-1)!)}`)
      console.log(`Guesses left: ${MAX_GUESSES - game.guesses.length}`)
    }
  }
  input.prompt()
}
input.close()
stop()

if (status(game) === 'playing') {
  console.log('\nBye.')
} else {
  const { title, titleZh, character, url } = clip.source
  console.log(`
${status(game) === 'won' ? 'Correct.' : 'Out of guesses.'}

${clip.hanzi}
${clip.pinyin}
${clip.translation}

${clip.words.map((w) => `${w.hanzi} (${w.pinyin}): ${w.gloss}`).join('\n')}

From ${title} (${titleZh})${character ? `, ${character}` : ''}
${url}

${share(date, game, page)}`)
}
