import type { StockDef } from '../types'

export const STOCKS: StockDef[] = [
  {
    ticker: '701K',
    name: '北斗重工プライム',
    shortName: '北斗重工',
    sector: 'defense',
    sectorLabel: '防衛・重工',
    startPrice: 4280,
    dividendYield: 0.024,
    volatility: 3,
    description:
      '防衛装備とプラントを手がける大型重工。予算拡大ニュースに反応しやすく、景気敏感でもあります。',
    lotHint: '値動きは中くらい。テーマ相場で跳ねやすい',
  },
  {
    ticker: '559S',
    name: 'あかつきSAR技研',
    shortName: 'あかつきSAR',
    sector: 'space',
    sectorLabel: '宇宙ベンチャー',
    startPrice: 1860,
    dividendYield: 0.002,
    volatility: 5,
    description:
      '小型衛星の合成開口レーダーが得意な新興企業。夢は大きい一方、資金繰りニュースで大きく振れます。',
    lotHint: '超ハイボラ。少額から様子見が無難',
  },
  {
    ticker: '489L',
    name: 'ルナカーゴ輸送',
    shortName: 'ルナカーゴ',
    sector: 'space',
    sectorLabel: '月面輸送',
    startPrice: 980,
    dividendYield: 0,
    volatility: 5,
    description:
      '月面への物資輸送を目指すスタートアップ。無配で、成功期待と延期報道が株価を大きく動かします。',
    lotHint: '夢枠。生活防衛資金とは分けて考える',
  },
  {
    ticker: '830M',
    name: 'みらいメガバンク',
    shortName: 'みらい銀',
    sector: 'bank',
    sectorLabel: '高配当銀行',
    startPrice: 3120,
    dividendYield: 0.041,
    volatility: 2,
    description:
      '国内最大級のメガバンク。金利上昇局面で利ざやが改善しやすく、配当狙いの定番候補です。',
    lotHint: '配当利回り高め。金利ニュースに敏感',
  },
  {
    ticker: '280F',
    name: 'こまち食品',
    shortName: 'こまち食品',
    sector: 'food',
    sectorLabel: '食品・優待',
    startPrice: 2540,
    dividendYield: 0.033,
    volatility: 1,
    description:
      '日常の食卓を支えるディフェンシブ銘柄。株主優待人気もあり、暴落時の下げが比較的ゆるやかです。',
    lotHint: '守り向き。優待イベントでも登場',
  },
  {
    ticker: '685A',
    name: '光半導体リーダー',
    shortName: '光半導体',
    sector: 'semicon',
    sectorLabel: 'AI半導体',
    startPrice: 8920,
    dividendYield: 0.012,
    volatility: 4,
    description:
      '生成AI向けの先端半導体を供給する成長株。ブーム再燃で急騰し、在庫調整で急落することもあります。',
    lotHint: '成長の主役。一本調子では上がらない',
  },
  {
    ticker: '466P',
    name: 'ゆめパークHD',
    shortName: 'ゆめパーク',
    sector: 'entame',
    sectorLabel: 'エンタメ',
    startPrice: 3670,
    dividendYield: 0.018,
    volatility: 3,
    description:
      'テーマパークと映像配信を展開。景気と人流の回復で強く、感染症や天候リスクにも反応します。',
    lotHint: '景気敏感。配当は控えめ',
  },
  {
    ticker: '255U',
    name: '米国まるごとETF',
    shortName: '米国ETF',
    sector: 'index',
    sectorLabel: 'インデックス',
    startPrice: 5120,
    dividendYield: 0.015,
    volatility: 2,
    description:
      '米国の主要企業にまとめて投資できるETF。個別株より値動きが穏やかで、長期の土台になりやすい存在です。',
    lotHint: '分散の基本。為替の影響も受ける',
  },
  {
    ticker: '951E',
    name: 'ひだまり電力インフラ',
    shortName: 'ひだまり電',
    sector: 'energy',
    sectorLabel: '再エネ・電力',
    startPrice: 1980,
    dividendYield: 0.036,
    volatility: 2,
    description:
      '再エネ発電と送電を手がけるインフラ企業。金利と政策ニュースで評価が変わり、配当は比較的安定しています。',
    lotHint: 'インカム寄り。政策で上下する',
  },
  {
    ticker: '805T',
    name: '東雲商事',
    shortName: '東雲商事',
    sector: 'trading',
    sectorLabel: '総合商社',
    startPrice: 6450,
    dividendYield: 0.035,
    volatility: 3,
    description:
      '資源・食料・機械を扱う総合商社。円安や資源高で追い風、世界景気の冷え込みで向かい風になります。',
    lotHint: '配当と景気の両取りを狙うタイプ',
  },
  {
    ticker: '450H',
    name: '白鷺製薬',
    shortName: '白鷺製薬',
    sector: 'pharma',
    sectorLabel: '医薬品',
    startPrice: 5210,
    dividendYield: 0.027,
    volatility: 2,
    description:
      '生活習慣病薬に強いメガファーマ。景気に左右されにくく、治験ニュースで一時的に動きます。',
    lotHint: 'ディフェンシブ。配当もそこそこ',
  },
  {
    ticker: '369C',
    name: '盾サイバーセキュリティ',
    shortName: '盾サイバー',
    sector: 'cyber',
    sectorLabel: 'サイバー防衛',
    startPrice: 2740,
    dividendYield: 0.008,
    volatility: 4,
    description:
      '企業と官公庁向けのセキュリティ企業。防衛予算や大規模障害の報道で注目が集まりやすい成長株です。',
    lotHint: 'テーマ性が強い。配当は薄い',
  },
]

export const STOCK_MAP: Record<string, StockDef> = Object.fromEntries(
  STOCKS.map((stock) => [stock.ticker, stock]),
)

export function getStock(ticker: string): StockDef {
  const stock = STOCK_MAP[ticker]
  if (!stock) throw new Error(`unknown ticker: ${ticker}`)
  return stock
}
