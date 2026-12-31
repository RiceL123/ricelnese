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

Needs Node 26.

```
npm ci
npm run dev                  # website
npm run play                 # terminal; add -- 2026-12-30 for another day
npm test && npm run check
```

## Adding a clip

1. Get the video file and find where the line starts and ends, in seconds.
2. `node scripts/cut.ts <id> <video> <start> <end> [w:h:x:y]`. The last argument crops, to lose burned-in subtitles.
3. Write `packages/clips/data/<id>.json`; its fields are in `packages/core/src/types.ts`.
4. Add it to the end of the list in `packages/clips/src/index.ts` and push.

After the last clip the list starts again from the first.
