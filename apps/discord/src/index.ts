import { addDays, guess, today } from '@ricelnese/core'
import {
  ApplicationCommandType,
  ComponentType,
  InteractionResponseType,
  InteractionType,
  MessageFlags,
  type APIApplicationCommandAutocompleteInteraction,
  type APIApplicationCommandInteraction,
  type APIInteraction,
  type APIInteractionResponse,
  type APIMessageComponentInteraction,
  type APIModalSubmitInteraction,
} from 'discord-api-types/v10'
import {
  clipOn,
  dailyPost,
  dates,
  gameMessage,
  guessLines,
  guessModal,
  shareText,
  slowPage,
  unpack,
  type Env,
} from './messages.ts'
import { verify } from './verify.ts'

const API = 'https://discord.com/api/v10'
const NO_CLIP = 'There is no clip for that day.'

export default {
  async fetch(request, env) {
    const { origin, pathname } = new URL(request.url)
    if (request.method === 'GET') return page(env, pathname)
    if (request.method !== 'POST') return new Response(null, { status: 405 })

    const body = await request.text()
    if (!(await verify(env.DISCORD_PUBLIC_KEY, request.headers, body))) {
      return new Response('Bad signature', { status: 401 })
    }
    const response = await respond(env, JSON.parse(body) as APIInteraction, origin)
    // 202 tells Discord that the answer went to the callback URL.
    return response ? Response.json(response) : new Response(null, { status: 202 })
  },

  async scheduled(controller, env) {
    const now = controller.scheduledTime
    const date = today(env.TIME_ZONE, new Date(now))
    if (date === today(env.TIME_ZONE, new Date(now - 3_600_000))) return // Not the first hour of the day.
    if (!env.CHANNEL_ID || !env.DISCORD_TOKEN) return console.log('No CHANNEL_ID or DISCORD_TOKEN: not posting.')
    await send(`/channels/${env.CHANNEL_ID}/messages`, await withClip(env, date, (message) => message), {
      authorization: `Bot ${env.DISCORD_TOKEN}`,
    })
  },
} satisfies ExportedHandler<Env>

function page(env: Env, pathname: string): Response {
  const date = pathname.match(/^\/slow\/([\d-]+)$/)?.[1]
  const clip = date && clipOn(env, date)
  if (!clip) return new Response('Not found', { status: 404 })
  return new Response(slowPage(env, date, clip), { headers: { 'content-type': 'text/html; charset=utf-8' } })
}

async function respond(env: Env, i: APIInteraction, origin: string): Promise<APIInteractionResponse | undefined> {
  switch (i.type) {
    case InteractionType.Ping:
      return { type: InteractionResponseType.Pong }
    case InteractionType.ApplicationCommandAutocomplete:
      return suggestDates(env, i)
    case InteractionType.ApplicationCommand:
      return daily(env, i)
    case InteractionType.MessageComponent:
      return pressed(env, i)
    case InteractionType.ModalSubmit:
      return guessed(env, i, origin)
  }
}

/** A reply only the player sees. */
function whisper(content: string): APIInteractionResponse {
  return {
    type: InteractionResponseType.ChannelMessageWithSource,
    data: { content, flags: MessageFlags.Ephemeral },
  }
}

function dateOption(i: APIApplicationCommandInteraction | APIApplicationCommandAutocompleteInteraction) {
  if (i.data.type !== ApplicationCommandType.ChatInput) return undefined
  const option = i.data.options?.find((o) => o.name === 'date')
  return option && 'value' in option ? String(option.value).trim() : undefined
}

function suggestDates(env: Env, i: APIApplicationCommandAutocompleteInteraction): APIInteractionResponse {
  const now = today(env.TIME_ZONE)
  const label = (date: string) =>
    date === now ? `${date} (today)` : date === addDays(now, -1) ? `${date} (yesterday)` : date
  const choices = dates(env)
    .map((date) => ({ name: label(date), value: date }))
    .filter((choice) => choice.name.includes(dateOption(i)?.toLowerCase() ?? ''))
    .slice(0, 25)
  return { type: InteractionResponseType.ApplicationCommandAutocompleteResult, data: { choices } }
}

/** Posts the clip. A file cannot go in the HTTP response, so this answers at the callback URL. */
async function daily(env: Env, i: APIApplicationCommandInteraction): Promise<APIInteractionResponse | undefined> {
  const date = dateOption(i) || today(env.TIME_ZONE)
  if (!clipOn(env, date)) return whisper(NO_CLIP)
  const form = await withClip(env, date, (data) => ({ type: InteractionResponseType.ChannelMessageWithSource, data }))
  await send(`/interactions/${i.id}/${i.token}/callback`, form)
}

function pressed(env: Env, i: APIMessageComponentInteraction): APIInteractionResponse {
  const [action, date = '', hits = ''] = i.data.custom_id.split(':')
  const clip = clipOn(env, date)
  if (!clip) return whisper(NO_CLIP)
  const game = unpack(clip, hits)
  if (action === 'guess') return { type: InteractionResponseType.Modal, data: guessModal(date, game) }

  const user = i.member?.user ?? i.user!
  return {
    type: InteractionResponseType.ChannelMessageWithSource,
    data: {
      content: `<@${user.id}>\n${shareText(env, date, game)}`,
      allowed_mentions: { parse: [] },
      flags: MessageFlags.SuppressEmbeds,
    },
  }
}

function guessed(env: Env, i: APIModalSubmitInteraction, origin: string): APIInteractionResponse {
  const [, date = '', hits = ''] = i.data.custom_id.split(':')
  const clip = clipOn(env, date)
  if (!clip) return whisper(NO_CLIP)

  const before = unpack(clip, hits)
  const after = guess(clip, before, textInput(i))
  if (after === before) return whisper('Type at least one English word.')

  const data = gameMessage(clip, date, after, hits ? guessLines(i.message?.content) : [], `${origin}/slow/${date}`)
  // The first guess comes from the public post, and starts the player's own message. Later ones update it.
  return hits
    ? { type: InteractionResponseType.UpdateMessage, data }
    : { type: InteractionResponseType.ChannelMessageWithSource, data: { ...data, flags: MessageFlags.Ephemeral } }
}

function textInput(i: APIModalSubmitInteraction): string {
  for (const label of i.data.components) {
    if (label.type === ComponentType.Label && label.component.type === ComponentType.TextInput) {
      return label.component.value
    }
  }
  return ''
}

/** The day's post with the clip as an attachment, which Discord always shows as a player. */
async function withClip(env: Env, date: string, payload: (message: object) => object): Promise<FormData> {
  const message = dailyPost(env, date)
  const form = new FormData()
  try {
    // Discord wants an answer in 3 seconds.
    const res = await fetch(`${env.SITE_URL}clips/${clipOn(env, date)!.id}.mp4`, { signal: AbortSignal.timeout(1800) })
    if (!res.ok) throw new Error(`Status ${res.status}`)
    // Named after the date, since the clip's own name gives the title away.
    form.set('files[0]', new Blob([await res.arrayBuffer()], { type: 'video/mp4' }), `ricelnese-${date}.mp4`)
  } catch (error) {
    console.error('Could not get the clip.', error)
    message.content += '\nThe clip did not load here. Watch it on the website.'
  }
  form.set('payload_json', JSON.stringify(payload(message)))
  return form
}

async function send(path: string, body: FormData, headers?: Record<string, string>): Promise<void> {
  // Discord requires a user agent in this form, and Workers send none by default.
  const userAgent = { 'user-agent': 'DiscordBot (https://discord.com, 1.0)' }
  const res = await fetch(API + path, { method: 'POST', body, headers: { ...userAgent, ...headers } })
  if (!res.ok) throw new Error(`Discord: ${res.status} ${await res.text()}`)
}
