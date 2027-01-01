// The tools for adding and reviewing clips, as an MCP server over stdio. See CLIPS.md, which it hands to agents.
import { readFileSync } from 'node:fs'
import { today, type Clip } from '@ricelnese/core'
import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import * as z from 'zod'
import { readClips } from '../../../packages/clips/write-index.ts'
import { check, decide, gradingErrors, mediaOf, readDraft, readDrafts, submit } from './drafts.ts'
import { edgeWarnings, frames, listen, loudness, seconds } from './media.ts'
import { publish } from './publish.ts'
import { nextDate } from './save.ts'
import { cached, cuesOf, cutVideo, download, originOf, search } from './video.ts'

const guide = readFileSync(`${import.meta.dirname}/../CLIPS.md`, 'utf8')

const say = (value: unknown) => ({
  content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value, null, 1) }],
})

/** A video in the cache by file name, or a draft or published clip by id. */
function find(file: string): string {
  if (file.endsWith('.mp4')) return cached(file)
  const path = /^[a-z0-9-]+$/.test(file) && mediaOf(file)
  if (!path) throw new Error(`There is no video or clip called ${file}.`)
  return path
}

async function part(file: string, start = 0, end?: number, longest = 60) {
  const path = find(file)
  const stop = Math.min(end ?? Infinity, await seconds(path))
  if (stop <= start) throw new Error('That part is empty or after the end of the video.')
  if (stop - start > longest) throw new Error(`Ask for at most ${longest} seconds at a time.`)
  return { path, start, end: stop }
}

const file = z.string().describe('A file from load_video or cut, or the id of a draft or published clip')
const start = z.number().min(0).optional().describe('Seconds. Default: the beginning')
const end = z.number().min(0).optional().describe('Seconds. Default: the end')
const by = z.string().trim().min(2).describe('Your own name and model, always the same. A clip cannot be reviewed by its maker')
const share = z.number().min(0).max(0.9).default(0)
const text = z.string().trim().min(1)
const chunks = z.array(z.object({
  meaning: text.describe('Short label, shown once the player has it'),
  accept: z.array(text).min(1),
})).min(1)
const right = z.array(text).describe('Varied correct translations as players would type them, at least 6')
const wrong = z.array(text).describe('Plausible but wrong translations, at least 3')

function createServer() {
  const server = new McpServer(
    { name: 'ricelnese', version: '1.0.0' },
    { instructions: 'Tools for adding and reviewing clips of ricelnese, a daily Mandarin listening game. Call guide first. Makers submit drafts, someone else reviews them, and only approved clips can be published.' },
  )

  server.registerTool('guide', {
    description: 'How to make and review a clip. Read it before anything else.',
    annotations: { readOnlyHint: true },
  }, async () => say(guide))

  server.registerTool('list_clips', {
    description: 'All published or approved clips, the drafts, and the next free day.',
    annotations: { readOnlyHint: true },
  }, async () => {
    const clips = readClips()
    return say({
      today: today(),
      nextFreeDay: nextDate(clips, today()),
      clips: clips.map((c) => `${c.date} ${c.id}: ${c.source.title} (${c.source.titleZh}), ${c.source.character ?? 'no character'}: ${c.hanzi}`),
      drafts: readDrafts().map((d) => `${d.clip.id} by ${d.by}, ${d.state}: ${d.clip.source.title}: ${d.clip.hanzi}`),
    })
  })

  server.registerTool('search_videos', {
    description: 'Searches YouTube. "verified" is the tick on the channel, a hint that it is official but no proof.',
    inputSchema: z.object({ query: text, limit: z.number().int().min(1).max(20).default(10) }),
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async ({ query, limit }) => say(await search(query, limit)))

  server.registerTool('load_video', {
    description: 'Downloads a video at 480p for the other tools. Takes up to a few minutes for a long one, so prefer short videos.',
    inputSchema: z.object({ url: z.url() }),
    annotations: { openWorldHint: true },
  }, async ({ url }) => {
    const { cues, ...video } = await download(url, () => {})
    return say({ ...video, seconds: await seconds(cached(video.file)), subtitleLines: cues.length })
  })

  server.registerTool('subtitles', {
    description: 'Subtitle lines of a loaded video with their times. They can differ from the speech, so confirm with listen.',
    inputSchema: z.object({ file, contains: z.string().default(''), from: z.number().min(0).default(0) }),
    annotations: { readOnlyHint: true },
  }, async ({ file, contains, from }) => {
    const { language, cues } = cuesOf(file)
    const found = cues.filter((c) => c.start >= from && c.text.toLowerCase().includes(contains.toLowerCase()))
    const lines = found.slice(0, 300).map((c) => `${c.start.toFixed(2)}-${c.end.toFixed(2)} ${c.text}`)
    const more = found.length > 300 ? `\nMore: ask again with from ${found[300]!.start}.` : ''
    return say(lines.length ? `Language: ${language}\n${lines.join('\n')}${more}` : 'No lines found.')
  })

  server.registerTool('look', {
    description: 'Evenly spaced frames of a video or clip in one picture, in reading order. Use many frames to check for subtitles.',
    inputSchema: z.object({ file, start, end, count: z.number().int().min(1).max(16).default(9) }),
    annotations: { readOnlyHint: true },
  }, async ({ file, count, ...range }) => {
    const p = await part(file, range.start, range.end, 600)
    const data = (await frames(p.path, p.start, p.end, count)).toString('base64')
    return { content: [{ type: 'image' as const, data, mimeType: 'image/jpeg' }] }
  })

  server.registerTool('listen', {
    description: 'Transcribes up to 60 seconds with Whisper large-v3-turbo, with word times, a confidence (near 0 is sure, under -0.6 is a guess) and the loudness of every 50 ms at both edges. The first call ever installs it, which takes minutes.',
    inputSchema: z.object({
      file, start, end,
      language: z.enum(['zh', 'yue', 'en', 'auto']).default('zh').describe('Try yue as well if it may be Cantonese'),
    }),
    annotations: { readOnlyHint: true },
  }, async ({ file, language, ...range }) => {
    const p = await part(file, range.start, range.end)
    const [heard, levels] = await Promise.all([listen(p.path, p.start, p.end, language), loudness(p.path, p.start, p.end)])
    const words = heard.words.map((w) => `${w.start}-${w.end} ${w.text}`).join(' | ')
    return say({
      ...heard, words, from: p.start, to: p.end,
      loudnessAtStart: levels.slice(0, 16).join(' '), loudnessAtEnd: levels.slice(-16).join(' '),
      warnings: edgeWarnings(levels),
    })
  })

  server.registerTool('cut', {
    description: 'Cuts a clip out of a loaded video. The crop is the share of the picture to remove on each side, 0 to 0.9, to lose burned-in subtitles.',
    inputSchema: z.object({
      file: z.string().describe('A file from load_video'),
      start: z.number().min(0), end: z.number().min(0),
      crop: z.object({ top: share, right: share, bottom: share, left: share }).prefault({}),
    }),
  }, async (request) => {
    const file = await cutVideo(request)
    return say({ file, seconds: await seconds(cached(file)) })
  })

  server.registerTool('try_grading', {
    description: 'Tests the phrases without saving anything. Lists only what goes wrong.',
    inputSchema: z.object({ translation: text, chunks, right, wrong }),
    annotations: { readOnlyHint: true },
  }, async ({ translation, chunks, right, wrong }) => {
    const errors = gradingErrors({ translation, chunks }, right, wrong)
    return say(errors.join('\n') || 'All as expected.')
  })

  server.registerTool('submit', {
    description: 'Files a clip for review after automatic checks. The same id replaces your draft, or proposes a change to a published clip. The day is chosen for you.',
    inputSchema: z.object({
      by,
      file: z.string().optional().describe('The file from cut. Leave out only to change the text of a draft or clip'),
      id: z.string().describe('Lowercase words with dashes, such as scissor-seven-song'),
      title: text.describe('In English, spelled as in list_clips if it is there'),
      titleZh: text,
      kind: z.enum(['show', 'game', 'movie', 'meme']).describe('meme: the line itself is famous online'),
      character: text.optional().describe('Who says it, only if certain'),
      song: z.boolean().optional().describe('True if the line is sung. kind is still what the song comes from'),
      context: text, hanzi: text, pinyin: text, translation: text, chunks,
      words: z.array(z.object({ hanzi: text, pinyin: text, gloss: text })).min(1),
      hardest: z.number().int().min(0),
      right, wrong,
      evidence: text.describe('How you confirmed the words, the speaker and the channel, and every doubt'),
    }),
  }, async ({ by, file, title, titleZh, kind, character, song, right, wrong, evidence, id, ...rest }) => {
    const warnings: string[] = []
    let where: Pick<Clip['source'], 'url' | 'start' | 'end'>
    if (file) {
      const { video, start, end } = originOf(file)
      where = { url: video.url, start, end }
      if (!video.verified) warnings.push(`The channel, ${video.channel}, has no tick. Make sure it is official.`)
      if (video.ageLimit) warnings.push('The video is age-restricted, so the link will not work for everyone.')
    } else {
      const old = readDrafts().find((d) => d.clip.id === id)?.clip ?? readClips().find((c) => c.id === id)
      if (!old) throw new Error('Cut the clip first and pass its file.')
      where = { url: old.source.url, start: old.source.start, end: old.source.end }
    }
    const clip = { id, language: 'zh-CN' as const, source: { title, titleZh, kind, ...(character && { character }), ...(song && { song: true as const }), ...where }, ...rest }
    warnings.push(...(await submit({ clip, by, evidence, right, wrong }, file && cached(file))))
    return say({ submitted: id, warnings, next: 'Someone else must review it.' })
  })

  server.registerTool('get_draft', {
    description: 'Everything about one draft: its text, evidence, earlier reviews and the automatic checks.',
    inputSchema: z.object({ id: z.string() }),
    annotations: { readOnlyHint: true },
  }, async ({ id }) => {
    const draft = readDraft(id)
    return say({ ...draft, checks: await check(draft.clip, mediaOf(id), draft.right, draft.wrong) })
  })

  server.registerTool('review', {
    description: 'Decides on a draft that someone else made, after you listened and looked yourself. Approving gives it a day but does not publish it. Rejecting deletes it.',
    inputSchema: z.object({
      id: z.string(), by,
      verdict: z.enum(['approve', 'request changes', 'reject']),
      note: text.describe('What you checked and heard, or what must change'),
    }),
    annotations: { destructiveHint: true },
  }, async ({ id, by, verdict, note }) => say(await decide(id, by, verdict, note)))

  server.registerTool('publish', {
    description: 'Runs the tests, then commits and pushes all approved clips to the live website. Only when the user asked for it.',
    annotations: { destructiveHint: true, openWorldHint: true },
  }, async () => say(await publish()))

  return server
}

serveStdio(createServer, { onerror: (error) => console.error(error) })
