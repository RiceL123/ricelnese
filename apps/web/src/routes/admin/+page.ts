import { resolve } from '$app/paths'
import type { Clip } from '@ricelnese/core'
import type { PageLoad } from './$types'

// All clips with their answers make a big page, and what is still to come depends on the visitor's day.
export const ssr = false

export const load: PageLoad = async ({ fetch }) => {
  const response = await fetch(resolve('/admin/clips.json'))
  return { clips: (await response.json()) as Clip[] }
}
