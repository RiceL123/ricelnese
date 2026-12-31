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
import c19 from '../data/qing-yu-nian-old-portrait.json' with { type: 'json' }
import c20 from '../data/link-click-big-hat.json' with { type: 'json' }
import c21 from '../data/go-ahead-seafood-sold-out.json' with { type: 'json' }
import c22 from '../data/to-be-hero-x-cafe-lunch.json' with { type: 'json' }
import c23 from '../data/scissor-seven-corridor.json' with { type: 'json' }
import c24 from '../data/qing-yu-nian-rainy-farewell.json' with { type: 'json' }
import c25 from '../data/link-click-club-star.json' with { type: 'json' }
import c26 from '../data/go-ahead-swing-advice.json' with { type: 'json' }
import c27 from '../data/to-be-hero-x-blush.json' with { type: 'json' }
import c28 from '../data/scissor-seven-mountain.json' with { type: 'json' }
import c29 from '../data/qing-yu-nian-exam-speech.json' with { type: 'json' }
import c30 from '../data/link-click-light-falls-song.json' with { type: 'json' }
import c31 from '../data/go-ahead-noodle-shop-snub.json' with { type: 'json' }
import c32 from '../data/to-be-hero-x-crowd.json' with { type: 'json' }
import c33 from '../data/scissor-seven-pier-intro.json' with { type: 'json' }
import c34 from '../data/qing-yu-nian-round-gate.json' with { type: 'json' }
import c35 from '../data/link-click-handshake.json' with { type: 'json' }
import c36 from '../data/go-ahead-27-seconds.json' with { type: 'json' }
import c37 from '../data/to-be-hero-x-safari-fans.json' with { type: 'json' }
import c38 from '../data/scissor-seven-forest-fire.json' with { type: 'json' }
import c39 from '../data/qing-yu-nian-carriage-poem.json' with { type: 'json' }
import c40 from '../data/link-click-bleachers.json' with { type: 'json' }
import c41 from '../data/go-ahead-clinic-compliment.json' with { type: 'json' }
import c42 from '../data/to-be-hero-x-dark-alley.json' with { type: 'json' }
import c43 from '../data/lord-of-mysteries-moving-out.json' with { type: 'json' }
import c44 from '../data/joy-of-life-shop-door.json' with { type: 'json' }
import c45 from '../data/link-click-old-platform.json' with { type: 'json' }
import c46 from '../data/go-ahead-wishing-tree.json' with { type: 'json' }
import c47 from '../data/to-be-hero-x-hospital-visit.json' with { type: 'json' }
import c48 from '../data/false-memory-giant-hammer.json' with { type: 'json' }
import c49 from '../data/qing-yu-nian-father-son-talk.json' with { type: 'json' }
import c50 from '../data/link-click-low-presence.json' with { type: 'json' }
import c51 from '../data/go-ahead-sofa-meltdown.json' with { type: 'json' }
import c52 from '../data/to-be-hero-x-camp-kitchen.json' with { type: 'json' }
import c53 from '../data/lord-of-mysteries-farewell-song.json' with { type: 'json' }
import c54 from '../data/qing-yu-nian-tagalong.json' with { type: 'json' }
import c55 from '../data/link-click-livestream.json' with { type: 'json' }
import c56 from '../data/scissor-seven-street-vow.json' with { type: 'json' }
import c57 from '../data/go-ahead-broke-heir.json' with { type: 'json' }
import c58 from '../data/to-be-hero-x-angry-boss.json' with { type: 'json' }
import c59 from '../data/joy-of-life-secret-novel.json' with { type: 'json' }
import c60 from '../data/link-click-straight-talk.json' with { type: 'json' }
import c61 from '../data/endfield-sword-raft.json' with { type: 'json' }
import c62 from '../data/false-memory-heavy-box.json' with { type: 'json' }
import c63 from '../data/scissor-seven-spinning-top.json' with { type: 'json' }
import c64 from '../data/joy-of-life-courtyard-chase.json' with { type: 'json' }
import c65 from '../data/go-ahead-breakfast-outfit.json' with { type: 'json' }
import c66 from '../data/to-be-hero-x-hostage.json' with { type: 'json' }
import c67 from '../data/link-click-watermelon.json' with { type: 'json' }
import c68 from '../data/lord-of-mysteries-night-visit.json' with { type: 'json' }
import c69 from '../data/qing-yu-nian-wedding-night.json' with { type: 'json' }
import c70 from '../data/endfield-rooftop-megaphone.json' with { type: 'json' }
import c71 from '../data/false-memory-courier-fee.json' with { type: 'json' }
import c72 from '../data/scissor-seven-hooded.json' with { type: 'json' }
import c73 from '../data/go-ahead-riverside-run.json' with { type: 'json' }
import c74 from '../data/qing-yu-nian-mothers-slap.json' with { type: 'json' }
import c75 from '../data/to-be-hero-x-golden-crown.json' with { type: 'json' }
import c76 from '../data/false-memory-song-2.json' with { type: 'json' }
import c77 from '../data/link-click-phone-home.json' with { type: 'json' }
import c78 from '../data/lord-of-mysteries-pricey-lunch.json' with { type: 'json' }
import c79 from '../data/qing-yu-nian-river-refugees.json' with { type: 'json' }
import c80 from '../data/endfield-night-visit.json' with { type: 'json' }
import c81 from '../data/scissor-seven-lost-arm.json' with { type: 'json' }
import c82 from '../data/go-ahead-shoulder-to-cry-on.json' with { type: 'json' }
import c83 from '../data/to-be-hero-x-test-results.json' with { type: 'json' }
import c84 from '../data/link-click-owl-diet.json' with { type: 'json' }
import c85 from '../data/qing-yu-nian-palace-feast.json' with { type: 'json' }
import c86 from '../data/all-devouring-whale-last-question.json' with { type: 'json' }
import c87 from '../data/false-memory-way-home.json' with { type: 'json' }
import c88 from '../data/lord-of-mysteries-overtime.json' with { type: 'json' }
import c89 from '../data/endfield-ink-visitor.json' with { type: 'json' }
import c90 from '../data/scissor-seven-sky-exit.json' with { type: 'json' }
import c91 from '../data/go-ahead-bedtime-philosopher.json' with { type: 'json' }
import c92 from '../data/to-be-hero-x-park-bench.json' with { type: 'json' }
import c93 from '../data/link-click-vivian.json' with { type: 'json' }
import c94 from '../data/qing-yu-nian-poisoned-wine.json' with { type: 'json' }
import c95 from '../data/all-devouring-whale-pond.json' with { type: 'json' }
import c96 from '../data/false-memory-in-the-ruins.json' with { type: 'json' }
import c97 from '../data/lord-of-mysteries-walking-stick.json' with { type: 'json' }
import c98 from '../data/endfield-letter-in-spring.json' with { type: 'json' }
import c99 from '../data/go-ahead-song.json' with { type: 'json' }
import c100 from '../data/scissor-seven-white-void.json' with { type: 'json' }
import c101 from '../data/to-be-hero-x-road-trip.json' with { type: 'json' }
import c102 from '../data/link-click-little-sister.json' with { type: 'json' }
import c103 from '../data/qing-yu-nian-messenger.json' with { type: 'json' }
import c104 from '../data/all-devouring-whale-cool-brother.json' with { type: 'json' }
import c105 from '../data/false-memory-hurried-hobby.json' with { type: 'json' }
import c106 from '../data/lord-of-mysteries-street-seller.json' with { type: 'json' }
import c107 from '../data/endfield-prototype-check.json' with { type: 'json' }
import c108 from '../data/go-ahead-folding-blanket.json' with { type: 'json' }
import c109 from '../data/scissor-seven-ringside.json' with { type: 'json' }
import c110 from '../data/to-be-hero-x-makeover.json' with { type: 'json' }
import c111 from '../data/link-click-car-photo.json' with { type: 'json' }
import c112 from '../data/qing-yu-nian-secret-manual.json' with { type: 'json' }
import c113 from '../data/valorant-banana-break.json' with { type: 'json' }
import c114 from '../data/overwatch-mei-wakes-up.json' with { type: 'json' }
import c115 from '../data/all-devouring-whale-excuse.json' with { type: 'json' }
import c116 from '../data/false-memory-taking-aim.json' with { type: 'json' }
import c117 from '../data/lord-of-mysteries-cane-shop.json' with { type: 'json' }
import c118 from '../data/endfield-endministrator-friends.json' with { type: 'json' }
import c119 from '../data/go-ahead-rooftop-snacks.json' with { type: 'json' }
import c120 from '../data/scissor-seven-puzzle-eye.json' with { type: 'json' }
import c121 from '../data/to-be-hero-x-camp-walkout.json' with { type: 'json' }
import c122 from '../data/joy-of-life-song.json' with { type: 'json' }
import c123 from '../data/link-click-sofa-rules.json' with { type: 'json' }
import c124 from '../data/valorant-locker-room.json' with { type: 'json' }
import c125 from '../data/overwatch-tonight.json' with { type: 'json' }
import c126 from '../data/all-devouring-whale-desert-cat.json' with { type: 'json' }
import c127 from '../data/false-memory-crown-in-the-rain.json' with { type: 'json' }
import c128 from '../data/lord-of-mysteries-angry-crew.json' with { type: 'json' }
import c129 from '../data/endfield-waffle.json' with { type: 'json' }
import c130 from '../data/go-ahead-piggyback-promise.json' with { type: 'json' }
import c131 from '../data/scissor-seven-moon-roof.json' with { type: 'json' }
import c132 from '../data/to-be-hero-x-helping-hand.json' with { type: 'json' }
import c133 from '../data/qing-yu-nian-dabao.json' with { type: 'json' }
import c134 from '../data/link-click-toy-collection.json' with { type: 'json' }
import c135 from '../data/valorant-press-table.json' with { type: 'json' }
import c136 from '../data/overwatch-mei-antenna.json' with { type: 'json' }
import c137 from '../data/all-devouring-whale-peach.json' with { type: 'json' }
import c138 from '../data/false-memory-masked-boss.json' with { type: 'json' }
import c139 from '../data/lord-of-mysteries-lost-cat.json' with { type: 'json' }
import c140 from '../data/endfield-rain-messenger.json' with { type: 'json' }
import c141 from '../data/go-ahead-corridor-praise.json' with { type: 'json' }
import c142 from '../data/scissor-seven-red-eyes.json' with { type: 'json' }
import c143 from '../data/to-be-hero-x-new-face.json' with { type: 'json' }
import c144 from '../data/joy-of-life-carriage-impostor.json' with { type: 'json' }
import c145 from '../data/all-devouring-whale-song.json' with { type: 'json' }
import c146 from '../data/link-click-interrogation-toast.json' with { type: 'json' }
import c147 from '../data/valorant-london-guide.json' with { type: 'json' }
import c148 from '../data/overwatch-errand.json' with { type: 'json' }
import c149 from '../data/false-memory-wrapped-gift.json' with { type: 'json' }
import c150 from '../data/lord-of-mysteries-sunny-forecast.json' with { type: 'json' }
import c151 from '../data/endfield-morning-greeting.json' with { type: 'json' }
import c152 from '../data/go-ahead-night-plea.json' with { type: 'json' }
import c153 from '../data/scissor-seven-redtooth.json' with { type: 'json' }
import c154 from '../data/to-be-hero-x-grand-entrance.json' with { type: 'json' }
import c155 from '../data/joy-of-life-swing-boy.json' with { type: 'json' }
import c156 from '../data/link-click-landlady.json' with { type: 'json' }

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
  c19,
  c20,
  c21,
  c22,
  c23,
  c24,
  c25,
  c26,
  c27,
  c28,
  c29,
  c30,
  c31,
  c32,
  c33,
  c34,
  c35,
  c36,
  c37,
  c38,
  c39,
  c40,
  c41,
  c42,
  c43,
  c44,
  c45,
  c46,
  c47,
  c48,
  c49,
  c50,
  c51,
  c52,
  c53,
  c54,
  c55,
  c56,
  c57,
  c58,
  c59,
  c60,
  c61,
  c62,
  c63,
  c64,
  c65,
  c66,
  c67,
  c68,
  c69,
  c70,
  c71,
  c72,
  c73,
  c74,
  c75,
  c76,
  c77,
  c78,
  c79,
  c80,
  c81,
  c82,
  c83,
  c84,
  c85,
  c86,
  c87,
  c88,
  c89,
  c90,
  c91,
  c92,
  c93,
  c94,
  c95,
  c96,
  c97,
  c98,
  c99,
  c100,
  c101,
  c102,
  c103,
  c104,
  c105,
  c106,
  c107,
  c108,
  c109,
  c110,
  c111,
  c112,
  c113,
  c114,
  c115,
  c116,
  c117,
  c118,
  c119,
  c120,
  c121,
  c122,
  c123,
  c124,
  c125,
  c126,
  c127,
  c128,
  c129,
  c130,
  c131,
  c132,
  c133,
  c134,
  c135,
  c136,
  c137,
  c138,
  c139,
  c140,
  c141,
  c142,
  c143,
  c144,
  c145,
  c146,
  c147,
  c148,
  c149,
  c150,
  c151,
  c152,
  c153,
  c154,
  c155,
  c156,
] as Clip[]

/** The date of the first clip. */
export const START = clips[0]!.date
