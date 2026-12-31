# ricelnese

A daily listening game: hear one Mandarin line from a show or game, type what it means in English.
Five guesses, and each miss unlocks a hint.

Play: https://ricel123.github.io/ricelnese/

| Folder | What it is |
|---|---|
| `packages/core` | The rules: grading, hints, schedule, streak, share text |
| `packages/clips` | The clips: one JSON and one mp4 each, in the order they run |
| `apps/web` | The website (Svelte, Vite) |
| `apps/discord` | The Discord bot (Cloudflare Worker), [setup](apps/discord/README.md) |
| `apps/cli` | The terminal version |
| `apps/admin` | A page for adding clips, only on your own computer |

Needs Node 26.

```
npm ci
npm run dev                  # website
npm run play                 # terminal; add -- 2026-12-30 for another day
npm test && npm run check
```

## Adding a clip

`npm run admin` opens a page that does it all: load a video by link or file, pick the line from its subtitles,
crop off burned-in ones, cut, fill in the text, try the grading, and save. Then commit and push `packages/clips`.

It needs `ffmpeg`, and gets `yt-dlp` by itself. Drafting the text uses the `claude` command if you have it.

Each clip has a day. New ones go on days still to come, and a day without its own clip repeats an old one.

To do it by hand, use `scripts/cut.ts`, write `packages/clips/data/<id>.json` (fields in `packages/core/src/types.ts`),
and run `node packages/clips/write-index.ts`.

## Link previews

Each day has its own page, `<site>/YYYY-MM-DD/`, with a picture and the clip for Discord, Twitter and others.
`apps/web/previews.ts` makes them for a year ahead at each build.
