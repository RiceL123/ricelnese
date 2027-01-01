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
  /** The day it runs, YYYY-MM-DD. No two clips share one. */
  date: string
  language: string
  source: {
    title: string
    titleZh: string
    /** A meme's `title` is the show or film it is from, or else the name it is known by. */
    kind: 'show' | 'game' | 'movie' | 'meme'
    character?: string
    /** The line is sung. `kind` is still what the song comes from. */
    song?: true
    url: string
    /** Seconds into the video at `url`. */
    start: number
    end: number
  }
  /** One sentence on who is speaking, in what, and what is going on. Shown with the source, so it can name both. */
  context: string
  hanzi: string
  pinyin: string
  translation: string
  chunks: Chunk[]
  words: Word[]
  /** Index into `words` of the word the last hint explains. */
  hardest: number
}
