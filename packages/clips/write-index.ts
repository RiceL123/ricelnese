// Writes src/index.ts from the files in data/. Run it after adding a clip by hand: node packages/clips/write-index.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { Clip } from '@ricelnese/core'

const DATA = `${import.meta.dirname}/data`

export function readClips(): Clip[] {
  return readdirSync(DATA)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(`${DATA}/${f}`, 'utf8')) as Clip)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function writeIndex() {
  const clips = readClips()
  const names = clips.map((_, i) => `c${i + 1}`)
  writeFileSync(
    `${import.meta.dirname}/src/index.ts`,
    `// Written by write-index.ts. Do not edit.
import type { Clip } from '@ricelnese/core'
${clips.map((c, i) => `import ${names[i]} from '../data/${c.id}.json' with { type: 'json' }`).join('\n')}

/** In date order. */
export const clips = [
${names.map((n) => `  ${n},\n`).join('')}] as Clip[]

/** The date of the first clip. */
export const START = clips[0]!.date
`,
  )
}

if (import.meta.main) writeIndex()
