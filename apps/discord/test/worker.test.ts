import { START, clips } from '@ricelnese/clips'
import { MAX_GUESSES, clipFor } from '@ricelnese/core'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import worker from '../src/index.ts'
import type { Env } from '../src/messages.ts'

const TODAY = '2026-12-31'
const clip = clipFor(clips, TODAY)!
const SITE = 'https://site.test/'

const keys = (await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify'])) as CryptoKeyPair
const env: Env = {
  DISCORD_PUBLIC_KEY: new Uint8Array((await crypto.subtle.exportKey('raw', keys.publicKey)) as ArrayBuffer).toHex(),
  DISCORD_TOKEN: 'bot-token',
  CHANNEL_ID: '42',
  TIME_ZONE: 'Australia/Sydney',
  SITE_URL: SITE,
}

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T01:00:00Z`) })
  fetchMock.mockReset().mockImplementation(async (url) => new Response(url.startsWith(SITE) ? 'video' : null))
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function post(interaction: object, tamper = ''): Promise<Response> {
  const body = JSON.stringify(interaction)
  const timestamp = '1798678800'
  const signature = await crypto.subtle.sign('Ed25519', keys.privateKey, new TextEncoder().encode(timestamp + body))
  const request = new Request('https://worker.test/', {
    method: 'POST',
    body: body + tamper,
    headers: { 'x-signature-ed25519': new Uint8Array(signature).toHex(), 'x-signature-timestamp': timestamp },
  })
  return worker.fetch(request as Parameters<typeof worker.fetch>[0], env)
}

// The replies are plain JSON, and the tests look at only a few fields.
const send = async (interaction: object): Promise<any> => (await post(interaction)).json()

const user = { id: '7' }
const command = (date?: string, type = 2) => ({
  type,
  id: '1',
  token: 'tok',
  data: { type: 1, name: 'daily', options: date === undefined ? [] : [{ type: 3, name: 'date', value: date }] },
})
const press = (custom_id: string) => ({ type: 3, member: { user }, data: { component_type: 2, custom_id } })
const submit = (custom_id: string, value: string, content?: string) => ({
  type: 5,
  member: { user },
  message: { content },
  data: { custom_id, components: [{ type: 18, component: { type: 4, custom_id: 'text', value } }] },
})

/** Plays through buttons and modals as Discord would. Returns every reply. */
async function play(date: string, guesses: string[]): Promise<any[]> {
  const replies = []
  let button = `guess:${date}:`
  let content = 'the public post'
  for (const text of guesses) {
    const modal = await send(press(button))
    expect(modal.type).toBe(9)
    const reply = await send(submit(modal.data.custom_id, text, content))
    replies.push(reply)
    button = reply.data.components[0].components[0].custom_id
    content = reply.data.content
  }
  return replies
}

function sent(call: number): { url: string; headers: Headers; payload: any; file: File | null } {
  const [url, init] = fetchMock.mock.calls[call]!
  const form = init!.body as FormData
  const file = form.get('files[0]') as unknown as File | null
  return { url, headers: new Headers(init!.headers), payload: JSON.parse(form.get('payload_json') as string), file }
}

test('answers a ping', async () => {
  expect(await send({ type: 1 })).toEqual({ type: 1 })
})

test('rejects bad and missing signatures', async () => {
  expect((await post({ type: 1 }, ' ')).status).toBe(401)
  const unsigned = new Request('https://worker.test/', { method: 'POST', body: '{"type":1}' })
  expect((await worker.fetch(unsigned as Parameters<typeof worker.fetch>[0], env)).status).toBe(401)
})

test('/daily posts the clip as a file', async () => {
  const response = await post(command())
  expect(response.status).toBe(202)
  expect(await response.text()).toBe('')
  expect(fetchMock.mock.calls[0]![0]).toBe(`${SITE}clips/${clip.id}.mp4`)
  const { url, payload, file } = sent(1)
  expect(url).toBe('https://discord.com/api/v10/interactions/1/tok/callback')
  expect(payload.type).toBe(4)
  expect(payload.data.content).toContain(TODAY)
  expect(payload.data.flags).toBeUndefined()
  expect(payload.data.components[0].components[0].custom_id).toBe(`guess:${TODAY}:`)
  expect(JSON.stringify(payload)).not.toContain(clip.source.title)
  expect(file!.name).toBe(`ricelnese-${TODAY}.mp4`)
  expect(await file!.text()).toBe('video')
})

test('/daily still posts when the clip does not load', async () => {
  fetchMock.mockImplementation(async (url) => new Response(null, { status: url.startsWith(SITE) ? 404 : 204 }))
  vi.spyOn(console, 'error').mockImplementationOnce(() => {})
  await post(command())
  const { payload, file } = sent(1)
  expect(file).toBeNull()
  expect(payload.data.content).toContain('Watch it on the website')
})

test('/daily takes a previous date, and refuses other ones', async () => {
  await post(command(START))
  expect(fetchMock.mock.calls[0]![0]).toBe(`${SITE}clips/${clips[0]!.id}.mp4`)
  expect(sent(1).payload.data.content).toContain(START)
  for (const date of ['2027-01-01', '2020-01-01', 'soon']) {
    expect((await send(command(date))).data).toEqual({ content: 'There is no clip for that day.', flags: 64 })
  }
})

test('autocompletes dates without titles', async () => {
  const all = (await send(command('', 4))).data.choices
  expect(all).toHaveLength(clips.filter((c) => c.date <= TODAY).length)
  expect(all[0]).toEqual({ name: `${TODAY} (today)`, value: TODAY })
  expect(all[1].name).toBe('2026-12-30 (yesterday)')
  expect((await send(command(START.slice(5), 4))).data.choices).toEqual([{ name: START, value: START }])
})

test('winning on the first guess', async () => {
  const [reply] = await play(TODAY, [clip.translation])
  expect(reply.type).toBe(4)
  expect(reply.data.flags).toBe(64)
  for (const text of ['Correct, 1/5', clip.hanzi, clip.pinyin, clip.translation, clip.source.title]) {
    expect(reply.data.content).toContain(text)
  }
  expect(reply.data.content).toContain(clip.words[0]!.gloss)
  expect(reply.data.components[0].components[0].custom_id).toMatch(`share:${TODAY}:`)
})

test('each miss unlocks a hint, and the fifth ends the game', async () => {
  const replies = await play(TODAY, ['qqq one', 'qqq two', 'qqq three', 'qqq four', 'qqq five'])
  expect(replies.map((r) => r.type)).toEqual([4, 7, 7, 7, 7])
  const hints = [`https://worker.test/slow/${TODAY}`, `Pinyin: ${clip.pinyin}`, `Characters: ${clip.hanzi}`, 'Hardest word:']
  replies.slice(0, 4).forEach((reply, i) => {
    hints.forEach((hint, j) => expect(reply.data.content.includes(hint)).toBe(j <= i))
    expect(reply.data.content).not.toContain(clip.source.title)
  })
  const end = replies[4].data.content
  expect(end).toContain('Out of guesses')
  expect(end).toContain(clip.translation)
  for (const word of ['one', 'two', 'three', 'four', 'five']) expect(end).toContain(`\`qqq ${word}\``)
})

test('shares a grid without spoilers', async () => {
  const replies = await play(TODAY, ['qqq', clip.translation])
  const shared = await send(press(replies[1].data.components[0].components[0].custom_id))
  const n = clip.chunks.length
  expect(shared.type).toBe(4)
  expect(shared.data.flags & 64).toBe(0)
  expect(shared.data.allowed_mentions).toEqual({ parse: [] })
  expect(shared.data.content).toBe(
    `<@7>\nricelnese ${TODAY} 2/5\n${'⬛'.repeat(n)}\n${'🟩'.repeat(n)}\n${SITE}${TODAY}/`,
  )
})

test('a blank guess costs nothing', async () => {
  const reply = await send(submit(`guess:${TODAY}:0`, '...'))
  expect(reply).toEqual({ type: 4, data: { content: 'Type at least one English word.', flags: 64 } })
})

test("stays within Discord's limits for every clip", { timeout: 60_000 }, async () => {
  vi.setSystemTime(new Date(`${clips.at(-1)!.date}T01:00:00Z`))
  const games = await Promise.all(clips.map(({ date }) => play(date, Array(MAX_GUESSES).fill('q'.repeat(150)))))
  expect(games.flat()).toHaveLength(clips.length * MAX_GUESSES)
  for (const reply of games.flat()) {
    expect(reply.data.content.length).toBeLessThan(2000)
    expect(reply.data.components[0].components[0].custom_id.length).toBeLessThanOrEqual(100)
  }
})

test('serves the slow player for playable days only', async () => {
  const get = (path: string) =>
    worker.fetch(new Request(`https://worker.test${path}`) as Parameters<typeof worker.fetch>[0], env)
  expect(await (await get(`/slow/${TODAY}`)).text()).toContain('playbackRate = 0.6')
  expect((await get('/slow/2027-01-01')).status).toBe(404)
  expect((await get('/')).status).toBe(404)
})

async function cron(time: string, over: Partial<Env> = {}) {
  vi.setSystemTime(new Date(time))
  await worker.scheduled({ scheduledTime: Date.parse(time) } as ScheduledController, { ...env, ...over })
}

test('cron posts once a day, at midnight in the time zone', async () => {
  // Sydney is at UTC+11 in summer and at UTC+10 in winter.
  await cron('2026-12-31T12:00:00Z')
  await cron('2026-12-31T14:00:00Z')
  await cron('2027-07-01T13:00:00Z')
  expect(fetchMock).not.toHaveBeenCalled()

  await cron('2026-12-30T13:00:00Z')
  const { url, headers, payload, file } = sent(1)
  expect(url).toBe('https://discord.com/api/v10/channels/42/messages')
  expect(headers.get('authorization')).toBe('Bot bot-token')
  expect(payload.content).toContain(TODAY)
  expect(file!.name).toBe(`ricelnese-${TODAY}.mp4`)

  await cron('2027-07-01T14:00:00Z')
  expect(sent(3).payload.content).toContain('2027-07-02')
})

test('cron does nothing without a channel, and reports a refusal', async () => {
  const log = vi.spyOn(console, 'log').mockImplementationOnce(() => {})
  await cron('2026-12-30T13:00:00Z', { CHANNEL_ID: '' })
  expect(fetchMock).not.toHaveBeenCalled()
  expect(log).toHaveBeenCalled()
  fetchMock.mockImplementation(async (url) => new Response('no', { status: url.startsWith(SITE) ? 200 : 403 }))
  await expect(cron('2026-12-30T13:00:00Z')).rejects.toThrow('403')
})
