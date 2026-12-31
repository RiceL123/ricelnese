import { readFileSync } from 'node:fs'

/** Picture size of an mp4, from the track header (tkhd) of its video track. The audio track's is 0 by 0. */
export function videoSize(path: string): { width: number; height: number } {
  const data = readFileSync(path)
  for (let i = data.indexOf('tkhd'); i > 0; i = data.indexOf('tkhd', i + 4)) {
    const width = data.readUInt16BE(i + 80)
    if (width) return { width, height: data.readUInt16BE(i + 84) }
  }
  throw new Error(`No picture in ${path}`)
}
