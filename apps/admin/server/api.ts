import type { IncomingMessage, ServerResponse } from 'node:http'
import { text } from 'node:stream/consumers'
import { today, type Clip } from '@ricelnese/core'
import { cut } from '../../../scripts/cut.ts'
import { readClips } from '../../../packages/clips/write-index.ts'
import { draft } from './draft.ts'
import { nextDate, save } from './save.ts'
import { CACHE, cached, download, upload } from './video.ts'

/** Shares of the picture to cut off, 0 to 1. */
export interface Crop {
  top: number
  right: number
  bottom: number
  left: number
}

export interface CutRequest {
  file: string
  start: number
  end: number
  crop: Crop
}

type Handler = (body: any, log: (line: string) => void, req: IncomingMessage) => unknown

const handlers: Record<string, Handler> = {
  clips: () => {
    const clips = readClips()
    return { clips, nextDate: nextDate(clips, today()) }
  },
  download: ({ url }: { url: string }, log) => download(url, log),
  upload: (_, __, req) => upload(decodeURIComponent(String(req.headers['x-name'])), req),
  cut: async ({ file, start, end, crop: c }: CutRequest) => {
    const video = cached(file)
    if (![start, end, c.top, c.right, c.bottom, c.left].every((n) => Number.isFinite(n) && n >= 0)) throw new Error('A number is missing.')
    if (end - start < 0.3 || end - start > 30) throw new Error('The clip must be between 0.3 and 30 seconds.')
    if (c.top + c.bottom > 0.9 || c.left + c.right > 0.9) throw new Error('The crop leaves nothing of the picture.')
    const out = `cut-${Date.now()}.mp4`
    await cut(video, `${CACHE}/${out}`, start, end, `iw*${1 - c.left - c.right}:ih*${1 - c.top - c.bottom}:iw*${c.left}:ih*${c.top}`)
    return { file: out }
  },
  draft: ({ hanzi, source, context }) => draft(hanzi, source, context),
  save: async ({ clip, isNew, file }: { clip: Clip; isNew: boolean; file?: string }) => {
    await save(clip, isNew, file ? cached(file) : undefined)
    return {}
  },
}

/** Answers in lines of JSON: any number of {log}, then one {result} or {error}. */
export async function api(req: IncomingMessage, res: ServerResponse) {
  const name = (req.url ?? '').slice(1).split('?')[0]!
  const handler = Object.hasOwn(handlers, name) ? handlers[name] : undefined
  // A page on another site can post here from this browser. It cannot set this header without asking first.
  if (!handler || req.method !== 'POST' || req.headers['x-admin'] !== '1') {
    res.writeHead(404).end()
    return
  }
  const send = (message: object) => res.write(`${JSON.stringify(message)}\n`)
  res.writeHead(200, { 'content-type': 'application/x-ndjson' })
  try {
    const body = name === 'upload' ? undefined : JSON.parse((await text(req)) || '{}')
    send({ result: await handler(body, (log) => send({ log }), req) })
  } catch (error) {
    send({ error: (error as Error).message })
  }
  res.end()
}
