import type { IncomingMessage, ServerResponse } from 'node:http'
import { text } from 'node:stream/consumers'
import { today, type Clip } from '@ricelnese/core'
import { readClips } from '../../../packages/clips/write-index.ts'
import { draft } from './draft.ts'
import { decide, readDrafts, type Verdict } from './drafts.ts'
import { publish } from './publish.ts'
import { nextDate, save } from './save.ts'
import { cached, cutVideo, download, upload, type CutRequest } from './video.ts'

type Handler = (body: any, log: (line: string) => void, req: IncomingMessage) => unknown

const handlers: Record<string, Handler> = {
  clips: () => {
    const clips = readClips()
    return { clips, nextDate: nextDate(clips, today()) }
  },
  download: ({ url }: { url: string }, log) => download(url, log),
  upload: (_, __, req) => upload(decodeURIComponent(String(req.headers['x-name'])), req),
  cut: async (request: CutRequest) => ({ file: await cutVideo(request) }),
  drafts: () => readDrafts(),
  decide: ({ id, verdict, note }: { id: string; verdict: Verdict; note: string }) => decide(id, 'a person, on the admin page', verdict, note),
  publish: () => publish(),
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
