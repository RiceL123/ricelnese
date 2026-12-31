import { asset } from '$app/paths'
import type { AssetPath } from '$app/types'

/** The URL of a clip's video or picture. */
export const media = (id: string, type: 'mp4' | 'jpg') => asset(`clips/${id}.${type}` as AssetPath)
