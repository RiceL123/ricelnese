import { clips } from '@ricelnese/clips'
import type { RequestHandler } from './$types'

export const prerender = true

export const GET: RequestHandler = () => Response.json(clips)
