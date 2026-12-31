// Registers /daily for the app that DISCORD_TOKEN belongs to. Run it again after changing the command.
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  type APIApplication,
  type RESTPutAPIApplicationCommandsJSONBody,
} from 'discord-api-types/v10'

const token = process.env.DISCORD_TOKEN
if (!token) {
  console.error('Set DISCORD_TOKEN in apps/discord/.dev.vars or in the environment.')
  process.exit(1)
}

const commands: RESTPutAPIApplicationCommandsJSONBody = [
  {
    type: ApplicationCommandType.ChatInput,
    name: 'daily',
    description: "Post today's clip, or a previous day's",
    options: [
      {
        type: ApplicationCommandOptionType.String,
        name: 'date',
        description: 'A previous day, as YYYY-MM-DD',
        autocomplete: true,
      },
    ],
  },
]

async function discord(method: string, path: string, body?: unknown): Promise<unknown> {
  const res = await fetch(`https://discord.com/api/v10${path}`, {
    method,
    headers: {
      authorization: `Bot ${token}`,
      'content-type': 'application/json',
      'user-agent': 'DiscordBot (https://discord.com, 1.0)',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Discord ${method} ${path}: ${res.status} ${await res.text()}`)
  return res.json()
}

const app = (await discord('GET', '/applications/@me')) as APIApplication
await discord('PUT', `/applications/${app.id}/commands`, commands)

// View Channel, Send Messages, Attach Files
const permissions = (1 << 10) | (1 << 11) | (1 << 15)
console.log(`Registered /daily for ${app.name}.

DISCORD_PUBLIC_KEY for wrangler.jsonc:
${app.verify_key}

Add the bot to a server:
https://discord.com/oauth2/authorize?client_id=${app.id}&scope=bot+applications.commands&permissions=${permissions}`)
