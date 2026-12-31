import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { START, clips } from '@ricelnese/clips'
import { addDays, clipFor, playableDates, today } from '@ricelnese/core'
import type { Plugin } from 'vite'

const SITE = 'https://ricel123.github.io/ricelnese/'
const MEDIA = `${import.meta.dirname}/../../packages/clips/media`
const ABOUT = 'Watch a short clip, hear one line of Mandarin, and type what it means. A new one every day.'

/** Picture size, from the track header (tkhd) of the video track. The audio track's is 0 by 0. */
function size(file: string): { width: number; height: number } {
  const data = readFileSync(file)
  for (let i = data.indexOf('tkhd'); i > 0; i = data.indexOf('tkhd', i + 4)) {
    const width = data.readUInt16BE(i + 80)
    if (width) return { width, height: data.readUInt16BE(i + 84) }
  }
  throw new Error(`No picture in ${file}`)
}

/** The tags that Discord, Twitter and others build a link's preview from. They must not name the show. */
function tags(title: string, path: string, image: string, video?: string): string {
  const property = (name: string, content: string | number) => `<meta property="og:${name}" content="${content}" />`
  const lines = [
    `<title>${title}</title>`,
    `<meta name="description" content="${ABOUT}" />`,
    `<link rel="canonical" href="${SITE}${path}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    property('site_name', 'ricelnese'),
    property('type', video ? 'video.other' : 'website'),
    property('title', title),
    property('description', ABOUT),
    property('url', `${SITE}${path}`),
    property('image', `${SITE}${image}`),
    property('image:width', 1200),
    property('image:height', 630),
    property('image:alt', 'A frame from the clip'),
  ]
  if (video) {
    const { width, height } = size(`${MEDIA}/${video}`)
    lines.push(
      property('video', `${SITE}clips/${video}`),
      property('video:type', 'video/mp4'),
      property('video:width', width),
      property('video:height', height),
    )
  }
  return lines.join('\n    ')
}

const HOME = tags('ricelnese: a daily Mandarin listening game', '', 'preview.jpg')

/** Previews are made without running the page, so each day gets its own copy of it, a year ahead. */
export function previews(): Plugin {
  return {
    name: 'previews',
    // A day's page is made from the built one, so the marker has to stay until then.
    transformIndexHtml: (html, { server }) => (server ? html.replace('<!-- preview -->', HOME) : html),
    closeBundle() {
      const dist = `${import.meta.dirname}/dist`
      const html = readFileSync(`${dist}/index.html`, 'utf8')
      if (!html.includes('<!-- preview -->')) throw new Error('index.html has no preview marker')
      const write = (path: string, head: string) => writeFileSync(`${dist}/${path}`, html.replace('<!-- preview -->', head))
      write('index.html', HOME)
      write('404.html', HOME)
      mkdirSync(`${dist}/admin`, { recursive: true })
      write('admin/index.html', `<title>ricelnese clips</title>\n    <meta name="robots" content="noindex" />`)
      for (const date of playableDates(START, addDays(today(), 366))) {
        const { id } = clipFor(clips, date)!
        mkdirSync(`${dist}/${date}`, { recursive: true })
        write(`${date}/index.html`, tags(`ricelnese ${date}: what does this line mean?`, `${date}/`, `clips/${id}.jpg`, `${id}.mp4`))
      }
    },
  }
}
