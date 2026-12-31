/** One idea in the line. A guess has it when it contains any phrase in `accept`. */
export interface Chunk {
  meaning: string
  accept: string[]
}

export interface Word {
  hanzi: string
  pinyin: string
  gloss: string
}

export interface Clip {
  /** Also the media file name: `<id>.mp4`. */
  id: string
  language: string
  source: {
    title: string
    titleZh: string
    kind: 'show' | 'game'
    character?: string
    url: string
    /** Seconds into the video at `url`. */
    start: number
    end: number
  }
  hanzi: string
  pinyin: string
  translation: string
  chunks: Chunk[]
  words: Word[]
  /** Index into `words` of the word the last hint explains. */
  hardest: number
}
