import { execFile, spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { cut } from '../../../scripts/cut.ts'

const run = promisify(execFile)

export const CACHE = `${import.meta.dirname}/../cache`
mkdirSync(CACHE, { recursive: true })

export interface Cue {
  start: number
  end: number
  text: string
}

export interface Video {
  /** File name in the cache. */
  file: string
  title: string
  url: string
  /** Language of `cues`. */
  language?: string
  cues: Cue[]
  channel?: string
  verified?: boolean
  ageLimit?: number
}

const ASSETS: Record<string, string> = {
  'linux-x64': 'yt-dlp_linux',
  'linux-arm64': 'yt-dlp_linux_aarch64',
  'darwin-x64': 'yt-dlp_macos',
  'darwin-arm64': 'yt-dlp_macos',
  'win32-x64': 'yt-dlp.exe',
}
const MONTH = 30 * 86_400_000

/** Gets yt-dlp itself, again when it is a month old, because YouTube breaks old versions. */
export async function ytDlp(log: (line: string) => void): Promise<string> {
  const path = `${CACHE}/yt-dlp${process.platform === 'win32' ? '.exe' : ''}`
  if (existsSync(path) && Date.now() - statSync(path).mtimeMs < MONTH) return path
  log('Getting yt-dlp')
  try {
    const res = await fetch('https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest')
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`)
    const release = (await res.json()) as { assets: { name: string; digest: string; browser_download_url: string }[] }
    const name = ASSETS[`${process.platform}-${process.arch}`]
    const asset = release.assets.find((a) => a.name === name)
    if (!asset) throw new Error(`yt-dlp has no build for ${process.platform}-${process.arch}`)
    const data = Buffer.from(await (await fetch(asset.browser_download_url)).arrayBuffer())
    if (`sha256:${createHash('sha256').update(data).digest('hex')}` !== asset.digest) throw new Error('yt-dlp arrived damaged')
    // Named after the process, because several servers may run at once.
    writeFileSync(`${path}.${process.pid}`, data, { mode: 0o755 })
    renameSync(`${path}.${process.pid}`, path)
  } catch (error) {
    if (!existsSync(path)) throw error
    log(`Using the old yt-dlp: ${(error as Error).message}`)
  }
  return path
}

interface Track {
  ext: string
  url: string
}
interface Info {
  title: string
  webpage_url: string
  channel?: string
  channel_is_verified?: boolean
  age_limit?: number
  language?: string | null
  subtitles?: Record<string, Track[]>
  automatic_captions?: Record<string, Track[]>
}

/** Chinese subtitles by a person first, then machine ones for Chinese speech, then English to find the scene by. */
export function pickTrack(info: Info): { language: string; url: string } | undefined {
  const find = (tracks: Record<string, Track[]> = {}, want: RegExp) => {
    for (const language of Object.keys(tracks).sort()) {
      const url = want.test(language) && tracks[language]!.find((t) => t.ext === 'json3')?.url
      if (url) return { language, url }
    }
    return undefined
  }
  return (
    find(info.subtitles, /^zh(-Hans|-CN)/) ??
    find(info.subtitles, /^zh/) ??
    find(info.automatic_captions, /^zh.*-orig$/) ??
    (info.language?.startsWith('zh') ? find(info.automatic_captions, /^zh(-Hans)?$/) : undefined) ??
    find(info.subtitles, /^en/)
  )
}

export function parseCues(json3: { events?: { tStartMs?: number; dDurationMs?: number; segs?: { utf8?: string }[] }[] }): Cue[] {
  return (json3.events ?? []).flatMap((e) => {
    const text = (e.segs ?? []).map((s) => s.utf8 ?? '').join('').replace(/\s+/g, ' ').trim()
    const start = (e.tStartMs ?? 0) / 1000
    return text ? [{ start, end: start + (e.dDurationMs ?? 0) / 1000, text }] : []
  })
}

export async function download(url: string, log: (line: string) => void): Promise<Video> {
  const { protocol } = new URL(url)
  if (protocol !== 'https:' && protocol !== 'http:') throw new Error('The link must start with http')
  const bin = await ytDlp(log)
  const common = ['--no-playlist', '--js-runtimes', `node:${process.execPath}`]
  log('Reading the video page')
  const { stdout } = await run(bin, [...common, '-J', '--', url], { maxBuffer: 1 << 28 })
  const info = JSON.parse(stdout) as Info

  const file = `${createHash('sha256').update(info.webpage_url).digest('hex').slice(0, 16)}.mp4`
  if (!existsSync(`${CACHE}/${file}`)) {
    const part = `${CACHE}/${process.pid}-${file}`
    // H.264 and AAC, so that every browser can play it here.
    const args = [...common, '-S', 'res:480,vcodec:h264,acodec:aac', '--merge-output-format', 'mp4', '--recode-video', 'mp4',
      '--newline', '-o', part, '--', url]
    await new Promise<void>((resolve, reject) => {
      const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] })
      let errors = ''
      child.stdout.on('data', (d) => log(String(d).trim().split('\n').at(-1)!))
      child.stderr.on('data', (d) => (errors += d))
      child.on('error', reject)
      child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(errors.trim() || `yt-dlp stopped with ${code}`))))
    })
    renameSync(part, `${CACHE}/${file}`)
  }

  let cues: Cue[] = []
  const track = pickTrack(info)
  if (track) {
    log('Getting the subtitles')
    const res = await fetch(track.url).catch(() => undefined)
    if (res?.ok) cues = parseCues(await res.json().catch(() => ({})))
    else log('The subtitles could not be loaded')
  }
  const video: Video = {
    file, title: info.title, url: info.webpage_url, language: track?.language, cues,
    channel: info.channel, verified: info.channel_is_verified ?? false, ageLimit: info.age_limit,
  }
  writeFileSync(`${CACHE}/${file}.json`, JSON.stringify(video))
  return video
}

/** The subtitles of a video that download() got. */
export function cuesOf(file: string): Video {
  cached(file)
  const path = `${CACHE}/${file}.json`
  if (!existsSync(path)) throw new Error('This file has no subtitles. It was not loaded from a link.')
  return JSON.parse(readFileSync(path, 'utf8'))
}

export async function search(query: string, limit: number) {
  const { stdout } = await run(await ytDlp(() => {}), ['--flat-playlist', '-J', '--', `ytsearch${limit}:${query}`], { maxBuffer: 1 << 26 })
  const { entries } = JSON.parse(stdout) as { entries: Record<string, unknown>[] }
  return entries.map((e) => ({
    title: e.title, url: `https://www.youtube.com/watch?v=${e.id}`, channel: e.channel,
    verified: e.channel_is_verified ?? false, seconds: e.duration, views: e.view_count,
  }))
}

/** Keeps a file from the user's disk, converted when a browser could not play it. */
export async function upload(name: string, body: NodeJS.ReadableStream): Promise<Video> {
  const key = createHash('sha256').update(`${name}${Date.now()}`).digest('hex').slice(0, 16)
  const raw = `${CACHE}/${key}.raw`
  const file = `${key}.mp4`
  try {
    await pipeline(body, createWriteStream(raw))
    const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,pix_fmt', '-of', 'csv=p=0', raw])
    const playable = /^h264,yuv420p/m.test(stdout) && /^aac/m.test(stdout)
    const codec = playable ? ['-c', 'copy'] : ['-vf', "scale=-2:'min(480,ih)',format=yuv420p", '-c:v', 'libx264', '-preset', 'veryfast', '-c:a', 'aac']
    await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-map', '0:v:0', '-map', '0:a:0', ...codec, '-movflags', '+faststart', `${CACHE}/${file}`])
  } finally {
    rmSync(raw, { force: true })
  }
  return { file, title: name, url: '', cues: [] }
}

export interface CutRequest {
  file: string
  start: number
  end: number
  /** Shares of the picture to cut off, 0 to 1. */
  crop: { top: number; right: number; bottom: number; left: number }
}

/** Cuts a clip out of a video in the cache, and returns the name of the new file there. */
export async function cutVideo({ file, start, end, crop: c }: CutRequest): Promise<string> {
  const video = cached(file)
  if (![start, end, c.top, c.right, c.bottom, c.left].every((n) => Number.isFinite(n) && n >= 0)) throw new Error('A number is missing.')
  if (end - start < 0.3 || end - start > 30) throw new Error('The clip must be between 0.3 and 30 seconds.')
  if (c.top + c.bottom > 0.9 || c.left + c.right > 0.9) throw new Error('The crop leaves nothing of the picture.')
  const out = `cut-${randomUUID()}.mp4`
  await cut(video, `${CACHE}/${out}`, start, end, `iw*${1 - c.left - c.right}:ih*${1 - c.top - c.bottom}:iw*${c.left}:ih*${c.top}`)
  writeFileSync(`${CACHE}/${out}.json`, JSON.stringify({ of: file, start, end }))
  return out
}

/** Which part of which video a cut is. */
export function originOf(cutFile: string): { video: Video; start: number; end: number } {
  cached(cutFile)
  const path = `${CACHE}/${cutFile}.json`
  const cut = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
  if (!cut.of) throw new Error('That file did not come from cut.')
  return { video: cuesOf(cut.of), start: cut.start, end: cut.end }
}

/** The path of a file in the cache, or an error for any other name. */
export function cached(file: unknown): string {
  if (typeof file !== 'string' || !readdirSync(CACHE).includes(file) || !file.endsWith('.mp4')) throw new Error('Unknown video')
  return `${CACHE}/${file}`
}
