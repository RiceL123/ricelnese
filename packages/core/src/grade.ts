import type { Clip } from './types.ts'

const CONTRACTIONS: [RegExp, string][] = [
  // Many people type these without the apostrophe.
  [/\b(is|are|was|were|do|does|did|has|have|had|ca|could|would|should|must|need)nt\b/g, "$1n't"],
  [/\bwont\b/g, "won't"],
  [/\b(you|they)(re|ve|ll)\b/g, "$1'$2"],
  [/\b(i)(m|ve)\b/g, "$1'$2"],
  [/\b(he|she|it|that|what|who|where|there|here)s\b/g, "$1's"],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/n't\b/g, ' not'],
  [/\b(let)'s\b/g, '$1 us'],
  [/'re\b/g, ' are'],
  [/'m\b/g, ' am'],
  [/'ll\b/g, ' will'],
  [/'ve\b/g, ' have'],
  [/\b(he|she|it|that|this|what|who|where|how|there|here)'s\b/g, '$1 is'],
  [/\bgonna\b/g, 'going to'],
  [/\bwanna\b/g, 'want to'],
]
const IGNORED = new Set(['a', 'an', 'the'])

export function normalize(text: string): string[] {
  let s = text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’‘`]/g, "'")
  for (const [from, to] of CONTRACTIONS) s = s.replace(from, to)
  return s.replace(/'/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w && !IGNORED.has(w))
}

/** Equal, or one typo apart in a word long enough that a typo is the likely reason. */
function sameWord(a: string, b: string): boolean {
  if (a === b) return true
  if (a.length < 6 || b.length < 6 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const x = a.slice(i)
  const y = b.slice(i)
  return (
    x.slice(1) === y.slice(1) ||
    x.slice(1) === y ||
    x === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  )
}

function contains(words: string[], phrase: string[]): boolean {
  if (phrase.length === 0) return false
  for (let i = 0; i + phrase.length <= words.length; i++) {
    if (phrase.every((p, j) => sameWord(words[i + j]!, p))) return true
  }
  return false
}

/** Which of the clip's chunks the guess has, in chunk order. */
export function grade(clip: Pick<Clip, 'chunks' | 'translation'>, guess: string): boolean[] {
  const words = normalize(guess)
  if (words.join(' ') === normalize(clip.translation).join(' ')) return clip.chunks.map(() => true)
  return clip.chunks.map((c) => c.accept.some((phrase) => contains(words, normalize(phrase))))
}
