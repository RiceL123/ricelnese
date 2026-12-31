import { resolve } from '$app/paths'
import type { RequestHandler } from './$types'

export const prerender = true

/** The pages for search engines. The days are left out: their canonical page is the home page. */
export const GET: RequestHandler = ({ url }) => {
  const pages = [resolve('/(game)'), resolve('/about')].map((path) => new URL(`${path.replace(/\/$/, '')}/`, url).href)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${page}</loc></url>`).join('\n')}
</urlset>
`
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } })
}
