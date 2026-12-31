# ricelnese

A daily listening game: hear one Mandarin line from a show or game, type what it means in English.
Five guesses, and each miss unlocks a hint.

Play: https://ricel123.github.io/ricelnese/

| Folder | What it is |
|---|---|
| `packages/core` | The rules: grading, hints, schedule, streak, share text |
| `packages/clips` | The clips: one JSON and one mp4 each, in the order they run |
| `apps/web` | The website (SvelteKit) |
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
crop off burned-in ones, cut, fill in the text, try the grading, save, and publish.

It needs `ffmpeg`, and gets `yt-dlp` by itself. Drafting the text uses the `claude` command if you have it.

Each clip has a day. New ones go on days still to come, and a day without its own clip repeats an old one.

To do it by hand, use `scripts/cut.ts`, write `packages/clips/data/<id>.json` (fields in `packages/core/src/types.ts`),
and run `node packages/clips/write-index.ts`.

`<site>/admin/` shows every clip with its answer and details, days to come included, but changes nothing.

## Clips by agents

`apps/admin/mcp.sh` is an MCP server with the same tools, so any agent that supports MCP can add and review clips.
Claude Code and opencode find it by themselves when started in this folder. For others, add a stdio server with the
command `bash` and the full path of `mcp.sh`.

1. One agent makes a clip and submits it as a draft. [CLIPS.md](apps/admin/CLIPS.md) has the rules, and agents get it from the `guide` tool.
2. Another agent, or you in `npm run admin`, approves it, asks for changes or rejects it. Agents give their own names,
   so tell each one who it is. Nobody can approve a clip under the name that made it.
3. `publish`, or the button on the admin page, runs the tests, then commits and pushes the approved clips.

Drafts stay on your computer in `apps/admin/drafts`. Transcribing needs `python3` and about 2 GB of disk, and installs itself on first use.

## Link previews

Each day has its own page, `<site>/YYYY-MM-DD/`, with a picture and the clip for Discord, Twitter and others.
They are prerendered by SvelteKit for a year ahead at each build, from `apps/web/src/routes/(game)/[date=date]`.

`<site>/feed.xml` is an RSS feed of the last 30 days, without answers. It comes from `apps/web/src/routes/feed.xml`.

The home page's preview explains the site, with a picture from today's clip. `pages.yml` builds the site again each midnight
in Sydney to change it and to add the day to the feed. GitHub turns that schedule off after 60 days without a commit; turn it on again in the Actions tab.

## License

Copyright (c) 2026-2027 Eric L. The code is under the [PolyForm Strict License 1.0.0](LICENSE.md): read it, learn from it and
run it for anything noncommercial, but do not share copies, change it or build on it.

The clips in `packages/clips/media` are not covered. They belong to the people who made the shows, games and songs.

Pull requests are not accepted. Issues are welcome, above all for fair answers that the game refused.
