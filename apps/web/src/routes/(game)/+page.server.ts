import { clips } from '@ricelnese/clips'
import { clipFor, today } from '@ricelnese/core'
import type { PageServerLoad } from './$types'

/** The clip in the link preview. The site is built again each midnight in Sydney to keep it today's. */
export const load: PageServerLoad = () => ({ clipId: clipFor(clips, today('Australia/Sydney'))!.id })
