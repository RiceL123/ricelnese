import type { DayInfo } from '#lib/Days.svelte'
import { clips } from '@ricelnese/clips'
import { tagsOf } from '@ricelnese/clips/titles'
import { json } from '@sveltejs/kit'

export const prerender = true

/** What the list of days says about each clip. One file for all pages, so that no page carries the whole list. */
export const GET = () =>
  json(
    clips.map((clip): DayInfo => {
      const types = tagsOf(clip).Type
      // "Show" says nothing that "Donghua" or "Live action" does not.
      return { date: clip.date, id: clip.id, title: clip.source.title, titleZh: clip.source.titleZh, types: types.length > 1 ? types.filter((type) => type !== 'Show') : types }
    }),
  )
