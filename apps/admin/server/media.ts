import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { promisify } from 'node:util'
import { CACHE } from './video.ts'

const run = promisify(execFile)

export async function seconds(path: string): Promise<number> {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path])
  return Number(stdout)
}

/** Evenly spaced frames in one JPEG, left to right and top to bottom. */
export async function frames(path: string, start: number, end: number, count: number): Promise<Buffer> {
  const columns = Math.ceil(Math.sqrt(count))
  const { stdout } = await run(
    'ffmpeg',
    ['-v', 'error', '-ss', `${start}`, '-t', `${end - start}`, '-i', path, '-frames:v', '1', '-q:v', '4', '-f', 'image2', '-c:v', 'mjpeg',
      '-vf', `fps=${count / (end - start)}:round=up,scale=512:-2,tile=${columns}x${Math.ceil(count / columns)}`, '-'],
    { encoding: 'buffer', maxBuffer: 1 << 26 },
  )
  if (!stdout.length) throw new Error('There is no picture in that part of the video.')
  return stdout
}

const STEP = 0.05
const RATE = 16_000

/** Loudness in dB of each 50 ms from `start` to `end`. */
export async function loudness(path: string, start: number, end: number): Promise<number[]> {
  const { stdout } = await run(
    'ffmpeg',
    ['-v', 'error', '-ss', `${start}`, '-t', `${end - start}`, '-i', path, '-map', '0:a:0', '-ac', '1', '-ar', `${RATE}`, '-f', 's16le', '-'],
    { encoding: 'buffer', maxBuffer: 1 << 28 },
  )
  const size = RATE * STEP
  const samples = new Int16Array(stdout.buffer, stdout.byteOffset, stdout.length >> 1)
  return Array.from({ length: Math.floor(samples.length / size) }, (_, i) => {
    let sum = 0
    for (let j = i * size; j < (i + 1) * size; j++) sum += (samples[j]! / 32768) ** 2
    return Math.round(10 * Math.log10(sum / size + 1e-9))
  })
}

/** What sounds wrong at the edges of a clip, going by its loudness alone. */
export function edgeWarnings(levels: number[]): string[] {
  if (levels.length < 12) return []
  const loud = [...levels].sort((a, b) => b - a)[Math.floor(levels.length / 10)]!
  const near = (part: number[]) => Math.max(...part) > loud - 9
  const warnings = []
  if (near(levels.slice(0, 2))) warnings.push('It is loud from the very start, so the first syllable may be cut into.')
  if (near(levels.slice(-2))) warnings.push('It is still loud at the very end, so the last syllable may be cut off.')
  return warnings
}

const PYTHON = `${CACHE}/venv/bin/python`

export interface Heard {
  language: string
  text: string
  /** Mean log probability: near 0 is sure, under -0.6 is a guess. */
  confidence: number
  words: { text: string; start: number; end: number }[]
}

/** Transcribes with Whisper, which is installed in the cache the first time. Times are in seconds of the file. */
export async function listen(path: string, start: number, end: number, language: string): Promise<Heard> {
  if (!existsSync(`${CACHE}/venv/ready`)) {
    await run('python3', ['-m', 'venv', `${CACHE}/venv`])
    await run(PYTHON, ['-m', 'pip', 'install', '-q', 'faster-whisper'], { maxBuffer: 1 << 26 })
    await run('touch', [`${CACHE}/venv/ready`])
  }
  const { stdout } = await run(
    PYTHON,
    [`${import.meta.dirname}/listen.py`, path, `${start}`, `${end}`, language, `${CACHE}/listen.lock`],
    { maxBuffer: 1 << 26 },
  )
  return JSON.parse(stdout)
}
