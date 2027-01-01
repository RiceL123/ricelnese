import type { Clip } from '@ricelnese/core'

export interface Title {
  /** When it first came out. Left out if no page says. */
  year?: number
  /** Left out for games, and for memes that are not from a show or film. */
  form?: 'Donghua' | 'Live action'
  /** Who directed it. Left empty for games. */
  creators: string[]
  studios: string[]
  genres: string[]
  /** Anything else worth finding it by. Reuse a tag that is here before making a new one. "Non-Chinese studio" is for shows, films and games by one, co-productions included. */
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
    genres: ['Shooter'], tags: ['Esports', 'FPS', 'Free to play', 'Hero shooter', 'Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Valorant', 'https://en.wikipedia.org/wiki/Riot_Games'],
  },
  Overwatch: {
    year: 2016, creators: [], studios: ['Blizzard Entertainment'],
    genres: ['Shooter'], tags: ['Esports', 'FPS', 'Free to play', 'Hero shooter', 'Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Overwatch', 'https://store.steampowered.com/app/2357570', 'https://en.wikipedia.org/wiki/Blizzard_Entertainment'],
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
  'The Karate Kid': {
    year: 2010, form: 'Live action', creators: ['Harald Zwart'], studios: ['Columbia Pictures'],
    genres: ['Drama', 'Martial arts'], tags: ['Kung fu', 'Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/The_Karate_Kid_(2010_film)'],
  },
  'Tai Chi Zero': {
    year: 2012, form: 'Live action', creators: ['Stephen Fung'], studios: ['Huayi Brothers', 'Diversion Pictures'],
    genres: ['Comedy', 'Martial arts'], tags: ['Kung fu', 'Steampunk'],
    sources: ['https://en.wikipedia.org/wiki/Tai_Chi_0'],
  },
  'Crouching Tiger, Hidden Dragon': {
    year: 2000, form: 'Live action', creators: ['Ang Lee'], studios: ['Columbia Pictures Film Production Asia', 'Edko Films'],
    genres: ['Wuxia'], tags: ['Based on a novel'],
    sources: ['https://en.wikipedia.org/wiki/Crouching_Tiger,_Hidden_Dragon'],
  },
  'Eye for an Eye: The Blind Swordsman': {
    year: 2022, form: 'Live action', creators: ['Yang Bingjia'], studios: ['Er Dong Pictures'],
    genres: ['Action', 'Drama', 'Wuxia'], tags: [],
    sources: ['https://tv.apple.com/ca/movie/eye-for-an-eye-the-blind-swordsman/umc.cmc.2w5cui5ojraiko7fvjqwidhd3', 'https://windowsonworlds.com/tag/yin-jian', 'https://www.kinoafisha.info/en/movies/8373385/'],
  },
  'The Mermaid': {
    year: 2016, form: 'Live action', creators: ['Stephen Chow'], studios: ['China Film Group', 'Edko Films'],
    genres: ['Comedy', 'Fantasy', 'Romance'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/The_Mermaid_(2016_film)'],
  },
  'The Island': {
    year: 2018, form: 'Live action', creators: ['Huang Bo'], studios: ['Shanghai Hanna Film Culture Media'],
    genres: ['Comedy', 'Fantasy'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/The_Island_(2018_Chinese_film)'],
  },
  YOLO: {
    year: 2024, form: 'Live action', creators: ['Jia Ling'], studios: ['China Film Group', 'Alibaba Pictures'],
    genres: ['Comedy', 'Drama'], tags: ['Boxing'],
    sources: ['https://en.wikipedia.org/wiki/YOLO_(film)'],
  },
  'Better Days': {
    year: 2019, form: 'Live action', creators: ['Derek Tsang'], studios: ['Henan Film Group', 'China Wit Media'],
    genres: ['Drama'], tags: ['Based on a novel'],
    sources: ['https://en.wikipedia.org/wiki/Better_Days_(2019_film)'],
  },
  'Scare Out': {
    year: 2026, form: 'Live action', creators: ['Zhang Yimou'], studios: ['China Film Group', 'Wanda Media'],
    genres: ['Thriller'], tags: ['Spies'],
    sources: ['https://en.wikipedia.org/wiki/Scare_Out'],
  },
  'Pegasus 3': {
    year: 2026, form: 'Live action', creators: ['Han Han'], studios: ['PMF Pictures'],
    genres: ['Comedy', 'Sports'], tags: ['Racing'],
    sources: ['https://en.wikipedia.org/wiki/Pegasus_3_(film)'],
  },
  'Deep Sea': {
    year: 2023, form: 'Donghua', creators: ['Tian Xiaopeng'], studios: ['October Media', 'Coloroom Pictures'],
    genres: ['Fantasy'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/Deep_Sea_(film)'],
  },
  Nobody: {
    year: 2025, form: 'Donghua', creators: ['Yu Shui'], studios: ['Shanghai Animation Film Studio'],
    genres: ['Comedy', 'Fantasy'], tags: ['Chinese mythology'],
    sources: ['https://en.wikipedia.org/wiki/Nobody_(2025_film)'],
  },
  'Green Snake': {
    year: 2021, form: 'Donghua', creators: ['Amp Wong'], studios: ['Light Chaser Animation Studios'],
    genres: ['Fantasy'], tags: ['Chinese mythology'],
    sources: ['https://en.wikipedia.org/wiki/Green_Snake_(2021_film)'],
  },
  'Chang An': {
    year: 2023, form: 'Donghua', creators: ['Xie Junwei', 'Zou Jing'], studios: ['Light Chaser Animation Studios'],
    genres: ['Drama', 'Historical'], tags: ['Poetry'],
    sources: ['https://en.wikipedia.org/wiki/Chang%27an_(film)'],
  },
  'The Legend of Hei': {
    year: 2019, form: 'Donghua', creators: ['MTJJ'], studios: ['HMCH'],
    genres: ['Adventure', 'Drama', 'Fantasy'], tags: [],
    sources: ['https://myanimelist.net/anime/40211', 'https://en.wikipedia.org/wiki/The_Legend_of_Hei'],
  },
  'The Legend of Hei 2': {
    year: 2025, form: 'Donghua', creators: ['MTJJ', 'Gu Jie'], studios: ['HMCH'],
    genres: ['Action', 'Adventure', 'Fantasy'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/The_Legend_of_Hei_II'],
  },
  'Eye for an Eye 2: Blind Vengeance': {
    year: 2024, form: 'Live action', creators: ['Yang Bingjia'], studios: [],
    genres: ['Action', 'Drama', 'Wuxia'], tags: [],
    sources: ['https://www.fareastfilms.com/?p=52731', 'https://www.boxofficemojo.com/title/tt30972810/credits', 'https://pro.imdb.com/title/tt30972810/news', 'https://loudandclearreviews.com/eye-for-an-eye-2-film-review'],
  },
  Successor: {
    year: 2024, form: 'Live action', creators: ['Yan Fei', 'Peng Damo'], studios: ['Zhejiang Kaixin Mahua Film'],
    genres: ['Comedy'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/Successor_(2024_film)'],
  },
  'Johnny Keep Walking!': {
    year: 2023, form: 'Live action', creators: ['Dong Runnian'], studios: [],
    genres: ['Comedy'], tags: ['Office life'],
    sources: ['https://en.wikipedia.org/wiki/Johnny_Keep_Walking!'],
  },
  'The Lychee Road': {
    year: 2025, form: 'Live action', creators: ['Da Peng'], studios: ['Shanghai Aimmedia Pictures', 'Tianjin Maoyan Weiying Culture Media'],
    genres: ['Comedy', 'Historical'], tags: ['Based on a novel'],
    sources: ['https://en.wikipedia.org/wiki/The_Lychee_Road'],
  },
  'Hi, Mom': {
    year: 2021, form: 'Live action', creators: ['Jia Ling'], studios: ['Beijing Jingxi Culture & Tourism'],
    genres: ['Comedy', 'Fantasy'], tags: ['Time travel'],
    sources: ['https://en.wikipedia.org/wiki/Hi,_Mom_(2021_film)'],
  },
  'Ne Zha': {
    year: 2019, form: 'Donghua', creators: ['Jiaozi'], studios: ['Chengdu Coco Cartoon', 'Beijing Enlight Pictures'],
    genres: ['Adventure', 'Fantasy'], tags: ['Based on a novel', 'Chinese mythology'],
    sources: ['https://en.wikipedia.org/wiki/Ne_Zha_(2019_film)'],
  },
  'Tears of Themis': {
    year: 2020, creators: [], studios: ['miHoYo'],
    genres: ['Adventure', 'Visual novel'], tags: ['Detectives', 'Free to play', 'Gacha', 'Otome'],
    sources: ['https://en.wikipedia.org/wiki/Tears_of_Themis'],
  },
  'Never Say Die': {
    year: 2017, form: 'Live action', creators: ['Song Yang', 'Zhang Chiyu'], studios: ['Fun Age Pictures', 'New Classics Media'],
    genres: ['Comedy', 'Fantasy', 'Sports'], tags: ['Body swapping'],
    sources: ['https://en.wikipedia.org/wiki/Never_Say_Die_(2017_film)'],
  },
  'Zhang Ya Wu Zhao': {
    creators: ['朝阳冬泳怪鸽'], studios: [], genres: ['Comedy'], tags: ['Fitness'],
    sources: ['https://www.bilibili.com/video/BV1fK4y1W7Qh/', 'https://www.youtube.com/watch?v=-5AIZoWWfmI'],
  },
  'Super Idol': {
    year: 2021, creators: ['Tian Yiming'], studios: [],
    genres: ['Mandopop'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/Tian_Yiming'],
  },
  'Yi Jian Mei': {
    year: 2020, creators: ['Zhang Aiqin'], studios: [],
    genres: ['Mandopop'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/Yi_Jian_Mei_(song)', 'https://radii.co/article/fei-yu-ching-tiktok-sensation'],
  },
  'Jin Sheng Yuan': {
    year: 2009, creators: ['Chuan Zi'], studios: [],
    genres: ['Folk'], tags: [],
    sources: ['https://nextshark.com/mandarin-language-song-this-lifes-fate-tiktok-challenge', 'https://www.ctdsb.net/c1679_202501/2359201.html'],
  },
  'Bing Chilling': {
    year: 2021, creators: ['John Cena'], studios: [],
    genres: [], tags: [],
    sources: ['https://uhlibraries.pressbooks.pub/chin3343sp23/chapter/bingchilling/', 'https://dailydot.com/memes/bing-chilling-john-cena/'],
  },
  'Romance of the Three Kingdoms': {
    year: 1994, form: 'Live action', creators: ['Wang Fulin'], studios: ['CCTV'],
    genres: ['Drama', 'Historical'], tags: ['Based on a novel'],
    sources: ['https://en.wikipedia.org/wiki/Romance_of_the_Three_Kingdoms_(TV_series)'],
  },
  'Empresses in the Palace': {
    year: 2011, form: 'Live action', creators: ['Zheng Xiaolong'], studios: ['Beijing TV Art Center'],
    genres: ['Drama', 'Historical'], tags: ['Based on a novel'],
    sources: ['https://en.wikipedia.org/wiki/Empresses_in_the_Palace'],
  },
  'Home with Kids': {
    year: 2005, form: 'Live action', creators: [], studios: ['Sky Ground People Media'],
    genres: ['Comedy'], tags: ['Sitcom'],
    sources: ['https://en.wikipedia.org/wiki/Home_with_Kids'],
  },
  'My Own Swordsman': {
    year: 2006, form: 'Live action', creators: ['Shang Jing', '宁财神'], studios: [],
    genres: ['Comedy', 'Wuxia'], tags: ['Sitcom'],
    sources: ['https://zh.wikipedia.org/wiki/武林外传'],
  },
  'A Date with Luyu': {
    year: 1998, form: 'Live action', creators: ['Chen Luyu'], studios: ['Phoenix Television'],
    genres: ['Talk show'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/A_Date_with_Luyu'],
  },
  'X-Change': {
    year: 2006, form: 'Live action', creators: ['李泓荔'], studios: ['Hunan TV'],
    genres: ['Reality show'], tags: [],
    sources: ['https://m.gelonghui.com/p/196545', 'https://www.jiemian.com/article/1309279.html'],
  },
  'Sunshine, Rainbow, White Pony': {
    year: 2018, creators: ['Wowkie Zhang'], studios: [], genres: ['Mandopop'], tags: [],
    sources: ['https://zh.wikipedia.org/wiki/阳光彩虹小白马', 'https://en.wikipedia.org/wiki/Wowkie_Zhang'],
  },
  'Fresh Off the Boat': {
    year: 2015, form: 'Live action', creators: ['Nahnatchka Khan'], studios: ['Fierce Baby Productions', 'The Detective Agency', '20th Century Fox Television'],
    genres: ['Comedy'], tags: ['Sitcom', 'Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Fresh_Off_the_Boat'],
  },
  'Danqiu Chinese': {
    creators: ['Danqiu'], studios: [], genres: [], tags: [],
    sources: ['https://www.youtube.com/channel/UCMPHtkIEpaPOHrmP-ILhM6g/about', 'https://www.instagram.com/danqiu2024/'],
  },
  'Crazy Rich Asians': {
    year: 2018, form: 'Live action', creators: ['Jon M. Chu'], studios: ['SK Global', 'Starlight Culture', 'Color Force', 'Ivanhoe Pictures', 'Electric Somewhere', 'Warner Bros. Pictures'],
    genres: ['Comedy', 'Drama', 'Romance'], tags: ['Based on a novel', 'Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Crazy_Rich_Asians_(film)'],
  },
  'Everything Everywhere All at Once': {
    year: 2022, form: 'Live action', creators: ['Daniel Kwan', 'Daniel Scheinert'], studios: ['A24', 'Gozie AGBO', 'Ley Line Entertainment', 'Year of the Rat', 'IAC Films'],
    genres: ['Comedy', 'Drama', 'Science fiction', 'Fantasy', 'Martial arts'], tags: ['Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Everything_Everywhere_All_at_Once'],
  },
  Mulan: {
    year: 2020, form: 'Live action', creators: ['Niki Caro'], studios: ['Walt Disney Pictures', 'Jason T. Reed Productions', 'Good Fear Content'],
    genres: ['Action', 'Drama', 'Fantasy'], tags: ['Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Mulan_(2020_film)'],
  },
  'The Farewell': {
    year: 2019, form: 'Live action', creators: ['Lulu Wang'], studios: ['Ray Productions', 'Big Beach', 'Depth of Field', 'Kindred Spirit', 'A24'],
    genres: ['Comedy', 'Drama'], tags: ['Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/The_Farewell_(2019_film)'],
  },
  Sifu: {
    year: 2022, creators: [], studios: ['Sloclap'],
    genres: ["Beat 'em up"], tags: ['Kung fu', 'Non-Chinese studio'],
    sources: ['https://en.wikipedia.org/wiki/Sifu_(video_game)', 'https://en.wikipedia.org/wiki/Sloclap'],
  },
  'Chinese Beaver': {
    year: 2022, creators: ['Yang Zikuang'], studios: [], genres: [], tags: [],
    sources: ['https://www.sixthtone.com/news/1015067', 'https://www.bilibili.com/video/BV1Z8411j7Jy/'],
  },
  'Subject Three': {
    year: 2023, creators: ['白菜Diva', '闻人听書_'], studios: [], genres: ['Folk'], tags: [],
    sources: ['https://en.wikipedia.org/wiki/Ke_Mu_San', 'https://www.youtube.com/watch?v=1qxnHhz0ySA'],
  },
  'IShowSpeed in China': {
    year: 2025, creators: ['IShowSpeed'], studios: [], genres: [], tags: [],
    sources: ['https://www.sixthtone.com/news/1017050', 'https://m.gmw.cn/2025-04/15/content_1304015706.htm'],
  },
  'The Case of Chen Shimei': {
    year: 2021, creators: ['Kang Wansheng'], studios: [], genres: ['Peking opera'], tags: [],
    sources: ['https://www.bilibili.com/video/BV1qS4y197sp', 'https://finance.sina.cn/2022-01-25/detail-ikyamrmz7299470.d.html', 'https://scripts.xikao.com/play/70402102'],
  },
  'Wang Tianxin Eats Dumplings': {
    year: 2022, creators: ['Wang Tianxin'], studios: [], genres: [], tags: [],
    sources: ['https://www.163.com/dy/article/H8ABH8B20552VFFU.html'],
  },
}

/** A clip's tags by group. */
export function tagsOf({ source: { title, kind, song } }: Pick<Clip, 'source'>) {
  const about = titles[title]
  const type = [kind[0]!.toUpperCase() + kind.slice(1), ...(about?.form ? [about.form] : []), ...(song ? ['Song'] : [])]
  return { Type: type, Title: [title], Creator: about?.creators ?? [], Studio: about?.studios ?? [], Genre: about?.genres ?? [], Tag: about?.tags ?? [], Year: about?.year ? [String(about.year)] : [] }
}
