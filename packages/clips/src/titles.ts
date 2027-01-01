import type { Clip } from '@ricelnese/core'

export interface Title {
  /** Left out for games. */
  form?: 'Donghua' | 'Live action'
  /** The creator, or the director. */
  creators: string[]
  studios: string[]
  genres: string[]
}

/** What every clip of a title shares, by `source.title`. */
export const titles: Record<string, Title> = {
  'Link Click': { form: 'Donghua', creators: ['Li Haoling'], studios: ['LAN Studio'], genres: ['Drama', 'Mystery', 'Supernatural'] },
  'To Be Hero X': { form: 'Donghua', creators: ['Li Haoling'], studios: ['BeDream'], genres: ['Action', 'Superhero'] },
  'Scissor Seven': { form: 'Donghua', creators: ['He Xiaofeng'], studios: ['Sharefun Studio'], genres: ['Action', 'Comedy', 'Martial arts'] },
  'Lord of Mysteries': { form: 'Donghua', creators: ['Xiong Ke'], studios: ['B.CMAY Pictures'], genres: ['Action', 'Fantasy', 'Mystery'] },
  'False Memory': { form: 'Donghua', creators: ['Li Shuyu', 'Liu Wenyu'], studios: ['火药方糖', '摔跤社'], genres: ['Action', 'Science fiction'] },
  'The All-devouring Whale: Homecoming': { form: 'Donghua', creators: ['Wei Tianxing'], studios: ['Big Firebird'], genres: ['Action', 'Fantasy'] },
  'Joy of Life': { form: 'Live action', creators: ['Sun Hao'], studios: ['New Classics', 'Tencent Pictures'], genres: ['Drama', 'Historical'] },
  'Go Ahead': { form: 'Live action', creators: ['Ding Ziguang'], studios: ['Huace Pictures'], genres: ['Drama', 'Family', 'Romance'] },
  'Arknights: Endfield': { creators: [], studios: ['Hypergryph'], genres: ['Action', 'Role-playing', 'Science fiction'] },
  VALORANT: { creators: [], studios: ['Riot Games'], genres: ['Shooter'] },
  Overwatch: { creators: [], studios: ['Blizzard'], genres: ['Shooter'] },
  'Black Myth: Wukong': { creators: [], studios: ['Game Science'], genres: ['Action', 'Role-playing'] },
  'Where Winds Meet': { creators: [], studios: ['Everstone Studio'], genres: ['Action', 'Martial arts', 'Role-playing'] },
}

/** A clip's tags by group. */
export function tagsOf({ source: { title, kind, song } }: Pick<Clip, 'source'>) {
  const about = titles[title]
  const type = [kind[0]!.toUpperCase() + kind.slice(1), ...(about?.form ? [about.form] : []), ...(song ? ['Song'] : [])]
  return { Type: type, Title: [title], Creator: about?.creators ?? [], Studio: about?.studios ?? [], Genre: about?.genres ?? [] }
}
