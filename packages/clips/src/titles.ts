import type { Clip } from '@ricelnese/core'

export interface Title {
  /** When it first came out. */
  year: number
  /** Left out for games. */
  form?: 'Donghua' | 'Live action'
  /** Who directed it. Left empty for games. */
  creators: string[]
  studios: string[]
  genres: string[]
  /** Anything else worth finding it by. Reuse a tag that is here before making a new one. */
  tags: string[]
  /** The pages that state all of the above. */
  sources: string[]
}

/** What every clip of a title shares, by `source.title`. Nothing goes in from memory: read it on a page and list that page in `sources`. */
export const titles: Record<string, Title> = {
  'Link Click': {
    year: 2021, form: 'Donghua', creators: ['Li Haoling'], studios: ['LAN Studio'],
    genres: ['Drama', 'Mystery', 'Suspense'], tags: ['Time travel'],
    sources: ['https://en.wikipedia.org/wiki/Link_Click', 'https://myanimelist.net/anime/44074'],
  },
  'To Be Hero X': {
    year: 2025, form: 'Donghua', creators: ['Li Haoling', 'Wang Fengbin'], studios: ['BeDream', 'LAN Studio', 'Paper Plane Animation Studio', 'PB Animation'],
    genres: ['Action', 'Superhero'], tags: ['Superpowers'],
    sources: ['https://en.wikipedia.org/wiki/To_Be_Hero_X', 'https://myanimelist.net/anime/53447'],
  },
  'Scissor Seven': {
    year: 2018, form: 'Donghua', creators: ['He Xiaofeng'], studios: ['Sharefun Studio', 'AHA Entertainment', 'Nurostar'],
    genres: ['Action', 'Comedy', 'Wuxia'], tags: ['Assassins', 'Based on a comic'],
    sources: ['https://en.wikipedia.org/wiki/Scissor_Seven'],
  },
  'Lord of Mysteries': {
    year: 2025, form: 'Donghua', creators: ['Xiong Ke'], studios: ['B.CMAY Pictures'],
    genres: ['Action', 'Fantasy', 'Mystery', 'Suspense'], tags: ['Based on a novel', 'Steampunk'],
    sources: ['https://myanimelist.net/anime/49818', 'https://en.wikipedia.org/wiki/Lord_of_Mysteries'],
  },
  'False Memory': {
    year: 2026, form: 'Donghua', creators: ['Li Shuyu', 'Liu Wenyu'], studios: ['火药方糖', '摔跤社'],
    genres: ['Action', 'Fantasy'], tags: ['Based on a short film'],
    sources: ['https://www.163.com/dy/article/L3EPCDSS0517EGE9.html', 'https://search.bilibili.com/bangumi?keyword=记忆管理局'],
  },
  'The All-devouring Whale: Homecoming': {
    year: 2025, form: 'Donghua', creators: ['Wei Tianxing'], studios: ['Big Firebird'],
    genres: ['Action', 'Fantasy'], tags: ['Based on a comic'],
    sources: ['https://myanimelist.net/anime/60572', 'https://anime.eiga.com/program/112764/'],
  },
  'Joy of Life': {
    year: 2019, form: 'Live action', creators: ['Sun Hao'], studios: ['New Classics Media', 'Tencent Pictures'],
    genres: ['Historical', 'Political', 'Romance'], tags: ['Based on a novel'],
    sources: ['https://en.wikipedia.org/wiki/Joy_of_Life_(TV_series)'],
  },
  'Go Ahead': {
    year: 2020, form: 'Live action', creators: ['Ding Ziguang'], studios: ['Huace Pictures'],
    genres: ['Drama', 'Family', 'Romance'], tags: ['Found family'],
    sources: ['https://en.wikipedia.org/wiki/Go_Ahead_(TV_series)'],
  },
  'Arknights: Endfield': {
    year: 2026, creators: [], studios: ['Hypergryph'],
    genres: ['Action', 'Role-playing'], tags: ['Factory building', 'Free to play', 'Gacha', 'Open world'],
    sources: ['https://en.wikipedia.org/wiki/Arknights:_Endfield', 'https://kotaku.com/games/arknights-endfield'],
  },
  VALORANT: {
    year: 2020, creators: [], studios: ['Riot Games'],
    genres: ['Shooter'], tags: ['Esports', 'FPS', 'Free to play', 'Hero shooter'],
    sources: ['https://en.wikipedia.org/wiki/Valorant'],
  },
  Overwatch: {
    year: 2016, creators: [], studios: ['Blizzard Entertainment'],
    genres: ['Shooter'], tags: ['Esports', 'FPS', 'Free to play', 'Hero shooter'],
    sources: ['https://en.wikipedia.org/wiki/Overwatch', 'https://store.steampowered.com/app/2357570'],
  },
  'Black Myth: Wukong': {
    year: 2024, creators: [], studios: ['Game Science'],
    genres: ['Action', 'Role-playing'], tags: ['Chinese mythology', 'Single-player'],
    sources: ['https://en.wikipedia.org/wiki/Black_Myth:_Wukong', 'https://store.steampowered.com/app/2358720'],
  },
  'Where Winds Meet': {
    year: 2024, creators: [], studios: ['Everstone Studio'],
    genres: ['Action', 'Role-playing', 'Wuxia'], tags: ['Free to play', 'Open world'],
    sources: ['https://en.wikipedia.org/wiki/Where_Winds_Meet', 'https://store.steampowered.com/app/3564740', 'https://www.gematsu.com/2024/12/where-winds-meet-pc-launches-december-27-for-pc-in-china-in-early-2025-for-ios-and-android'],
  },
  'Wuthering Waves': {
    year: 2024, creators: [], studios: ['Kuro Games'],
    genres: ['Action', 'Role-playing'], tags: ['Free to play', 'Gacha', 'Open world'],
    sources: ['https://en.wikipedia.org/wiki/Wuthering_Waves'],
  },
  'Genshin Impact': {
    year: 2020, creators: [], studios: ['miHoYo'],
    genres: ['Action', 'Fantasy', 'Role-playing'], tags: ['Free to play', 'Gacha', 'Open world'],
    sources: ['https://en.wikipedia.org/wiki/Genshin_Impact'],
  },
  'Honkai: Star Rail': {
    year: 2023, creators: [], studios: ['miHoYo'],
    genres: ['Role-playing'], tags: ['Free to play', 'Gacha', 'Turn-based'],
    sources: ['https://en.wikipedia.org/wiki/Honkai:_Star_Rail'],
  },
  'Zenless Zone Zero': {
    year: 2024, creators: [], studios: ['miHoYo'],
    genres: ['Action', 'Role-playing'], tags: ['Free to play', 'Gacha', 'Post-apocalyptic'],
    sources: ['https://en.wikipedia.org/wiki/Zenless_Zone_Zero'],
  },
  'Honkai Impact 3rd': {
    year: 2016, creators: [], studios: ['miHoYo'],
    genres: ['Action', 'Role-playing'], tags: ['Free to play', 'Gacha'],
    sources: ['https://en.wikipedia.org/wiki/Honkai_Impact_3rd'],
  },
}

/** A clip's tags by group. */
export function tagsOf({ source: { title, kind, song } }: Pick<Clip, 'source'>) {
  const about = titles[title]
  const type = [kind[0]!.toUpperCase() + kind.slice(1), ...(about?.form ? [about.form] : []), ...(song ? ['Song'] : [])]
  return { Type: type, Title: [title], Creator: about?.creators ?? [], Studio: about?.studios ?? [], Genre: about?.genres ?? [], Tag: about?.tags ?? [], Year: about ? [String(about.year)] : [] }
}
