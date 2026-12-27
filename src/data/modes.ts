import type { ModeDef } from '../types'

export const MODES: ModeDef[] = [
  {
    id: 'steady',
    name: '堅実サラリーマン',
    tagline: '初期資金に余裕。高配当とインデックスでじっくり育てる',
    detail:
      '手元資金は厚め。毎月の給与も安定しているので、配当株や米国インデックスを積み上げやすいスタートです。信用取引は最初使えません。',
    cash: 1_800_000,
    salary: 320_000,
    bonus: 780_000,
    marginEnabled: false,
    sideIncome: false,
    nisaYearly: 3_600_000,
  },
  {
    id: 'sidejob',
    name: '兼業投資家',
    tagline: '給与に加えて、副収入のチャンスあり',
    detail:
      '本業の給与に加え、副業やスキル販売のチャンスマスが少し多め。資金は中くらいなので、攻守のバランスが問われます。',
    cash: 1_100_000,
    salary: 280_000,
    bonus: 620_000,
    marginEnabled: false,
    sideIncome: true,
    nisaYearly: 3_600_000,
  },
  {
    id: 'highrisk',
    name: 'ハイリスク挑戦',
    tagline: '資金は少なめ。最初から信用取引ができる',
    detail:
      'スタート資金は心もとない一方、最初から信用取引（レバレッジ最大3倍）が使えます。当たれば一気に資産が伸び、外れれば追証の恐怖も。',
    cash: 480_000,
    salary: 240_000,
    bonus: 420_000,
    marginEnabled: true,
    sideIncome: false,
    nisaYearly: 3_600_000,
  },
]

export function getMode(id: ModeDef['id']): ModeDef {
  const mode = MODES.find((item) => item.id === id)
  if (!mode) throw new Error(`unknown mode: ${id}`)
  return mode
}
