// Written by write-index.ts. Do not edit.
import type { Clip } from '@ricelnese/core'
import c1 from '../data/link-click.json' with { type: 'json' }
import c2 from '../data/tangtang.json' with { type: 'json' }
import c3 from '../data/false-memory.json' with { type: 'json' }
import c4 from '../data/scissor-seven.json' with { type: 'json' }
import c5 from '../data/qing-yu-nian.json' with { type: 'json' }
import c6 from '../data/wuyang.json' with { type: 'json' }
import c7 from '../data/go-ahead.json' with { type: 'json' }
import c8 from '../data/lord-of-mysteries.json' with { type: 'json' }
import c9 from '../data/endfield-si.json' with { type: 'json' }
import c10 from '../data/to-be-hero-x.json' with { type: 'json' }
import c11 from '../data/valorant-sage.json' with { type: 'json' }
import c12 from '../data/black-myth-wukong.json' with { type: 'json' }
import c13 from '../data/where-winds-meet.json' with { type: 'json' }
import c14 from '../data/all-devouring-whale.json' with { type: 'json' }
import c15 from '../data/false-memory-song.json' with { type: 'json' }
import c16 from '../data/zhuang-fangyi-song.json' with { type: 'json' }
import c17 from '../data/scissor-seven-song.json' with { type: 'json' }
import c18 from '../data/black-myth-wukong-song.json' with { type: 'json' }

/** In date order. */
export const clips = [
  c1,
  c2,
  c3,
  c4,
  c5,
  c6,
  c7,
  c8,
  c9,
  c10,
  c11,
  c12,
  c13,
  c14,
  c15,
  c16,
  c17,
  c18,
] as Clip[]

/** The date of the first clip. */
export const START = clips[0]!.date
