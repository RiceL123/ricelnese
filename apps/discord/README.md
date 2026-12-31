# ricelnese Discord bot

A Cloudflare Worker that answers Discord over HTTP. It runs on Cloudflare's free plan: no card, no database and no server.

- `/daily` posts today's clip, and `/daily date:2026-12-25` posts a previous day's.
- **Guess** opens a box to type in. Only you see your guesses, the feedback and the hints.
- **Share result** posts your grid without spoilers.
- With a channel set, the bot posts the new clip there at midnight.

The website must be deployed first, because the bot gets the clips from it.

## Setup

You need Node 26. Run `npm install` in the root of the repo, then do the rest in `apps/discord`.

### 1. Discord app

1. Open <https://discord.com/developers/applications> and create a **New Application**.
2. In **Bot**, press **Reset Token** and copy the token. Keep it secret.
3. Run `cp .dev.vars.example .dev.vars` and paste the token after `DISCORD_TOKEN=`.
4. Run `npm run register`. It creates `/daily`, then prints your public key and a link to add the bot to a server.
5. Paste the public key into `DISCORD_PUBLIC_KEY` in `wrangler.jsonc`. It is not a secret, so you can commit it.
6. Open the link and add the bot to your server.

### 2. Cloudflare

1. Make a free account at <https://dash.cloudflare.com/sign-up>.
2. Run `npx wrangler login`.
3. Run `npm run deploy`. The first time, it asks you to pick a `workers.dev` name. It ends by printing the worker's URL, like `https://ricelnese-discord.<name>.workers.dev`.

### 3. Connect them

In the Developer Portal, open your app's **General Information**, paste the worker's URL into **Interactions Endpoint URL**, and save. Discord checks the URL as you save, so it only works with the right public key deployed.

Type `/daily` in your server.

### 4. Daily post (optional)

1. In Discord, turn on **User Settings > Advanced > Developer Mode**. Then right-click the channel and choose **Copy Channel ID**.
2. Paste it into `CHANNEL_ID` in `wrangler.jsonc`. Change `TIME_ZONE` too if you are not in Sydney.
3. Run `npx wrangler secret put DISCORD_TOKEN` and paste the bot token.
4. Run `npm run deploy`.

The bot needs View Channel, Send Messages and Attach Files in that channel.

### 5. Deploy from GitHub (optional)

`.github/workflows/discord.yml` deploys on each push to `main` once the repo has these secrets, in **Settings > Secrets and variables > Actions**. Without them it skips.

- `CLOUDFLARE_API_TOKEN`: make one at <https://dash.cloudflare.com/profile/api-tokens> with the **Edit Cloudflare Workers** template.
- `CLOUDFLARE_ACCOUNT_ID`: `npx wrangler whoami` shows it.

The bot has the clip list built in, so deploy it again when clips change.

## Notes

- Buttons carry the game in their IDs, so there is nothing to store. Pressing **Guess** on the public post starts a new game.
- Discord cannot slow a video down. The slow hint links to a small page on the worker (`/slow/<date>`) that plays the clip at 0.6x.
- `npx wrangler tail` shows the live logs.
- `npm run dev` runs the worker on your machine. Run the tests from the root with `npm test`.
