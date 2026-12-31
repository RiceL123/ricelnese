import { media } from '#lib/media.ts'
import { TIME_ZONE, buildDay } from '#lib/server/today.ts'
import { resolve } from '$app/paths'
import { START, clips } from '@ricelnese/clips'
import { clipFor, playableDates } from '@ricelnese/core'
import type { RequestHandler } from './$types'

export const prerender = true

const DAYS = 30

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** The latest days as RSS. Like the link previews, it must not name the show or give the answer. */
export const GET: RequestHandler = ({ url }) => {
  const absolute = (path: string) => new URL(path, url).href

  const items = playableDates(START, buildDay())
    .slice(0, DAYS)
    .map((date) => {
      const link = absolute(`${resolve('/(game)/[date=date]', { date }).replace(/\/$/, '')}/`)
      const image = absolute(media(clipFor(clips, date)!.id, 'jpg'))
      const midnight = Temporal.PlainDate.from(date).toZonedDateTime(TIME_ZONE)
      const html = `<p><a href="${link}"><img src="${image}" alt="A frame from the clip" width="600"></a></p>
<p>Watch the clip, listen to the line, and type what it means in English.</p>
<p><a href="${link}">Play the clip for ${date}</a></p>`
      return `
    <item>
      <title>ricelnese ${date}: what does this line mean?</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${new Date(midnight.epochMilliseconds).toUTCString()}</pubDate>
      <description>${escape(html)}</description>
    </item>`
    })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ricelnese</title>
    <link>${absolute(`${resolve('/(game)').replace(/\/$/, '')}/`)}</link>
    <description>A daily Mandarin listening game: hear one line and type what it means in English.</description>
    <language>en</language>
    <atom:link href="${url.href}" rel="self" type="application/rss+xml" />${items.join('')}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
