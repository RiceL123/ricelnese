import { execFile, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'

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
async function ytDlp(log: (line: string) => void): Promise<string> {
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
    writeFileSync(`${path}.new`, data, { mode: 0o755 })
    renameSync(`${path}.new`, path)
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
    // H.264 and AAC, so that every browser can play it here.
    const args = [...common, '-S', 'res:480,vcodec:h264,acodec:aac', '--merge-output-format', 'mp4', '--recode-video', 'mp4',
      '--newline', '-o', `${CACHE}/${file}`, '--', url]
    await new Promise<void>((resolve, reject) => {
      const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] })
      let errors = ''
      child.stdout.on('data', (d) => log(String(d).trim().split('\n').at(-1)!))
      child.stderr.on('data', (d) => (errors += d))
      child.on('error', reject)
      child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(errors.trim() || `yt-dlp stopped with ${code}`))))
    })
  }

  let cues: Cue[] = []
  const track = pickTrack(info)
  if (track) {
    log('Getting the subtitles')
    const res = await fetch(track.url).catch(() => undefined)
    if (res?.ok) cues = parseCues(await res.json().catch(() => ({})))
    else log('The subtitles could not be loaded')
  }
  return { file, title: info.title, url: info.webpage_url, language: track?.language, cues }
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

/** The path of a file in the cache, or an error for any other name. */
export function cached(file: unknown): string {
  if (typeof file !== 'string' || !readdirSync(CACHE).includes(file) || !file.endsWith('.mp4')) throw new Error('Unknown video')
  return `${CACHE}/${file}`
}
