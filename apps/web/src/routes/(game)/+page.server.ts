import { buildDay } from '#lib/server/today.ts'
import { clips } from '@ricelnese/clips'
import { clipFor } from '@ricelnese/core'
import type { PageServerLoad } from './$types'

/** The clip in the link preview. */
export const load: PageServerLoad = () => ({ clipId: clipFor(clips, buildDay())!.id })
