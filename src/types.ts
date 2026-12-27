export type ModeId = 'steady' | 'sidejob' | 'highrisk'

export type TileKind =
  | 'start'
  | 'payday'
  | 'bonus'
  | 'news'
  | 'life'
  | 'chance'
  | 'quiet'
  | 'goal'

export type AccountType = 'nisa' | 'tokutei' | 'margin'

export type CompanyMood = 'excellent' | 'good' | 'normal' | 'weak' | 'bad'

export type Sector =
  | 'defense'
  | 'space'
  | 'bank'
  | 'food'
  | 'semicon'
  | 'entame'
  | 'index'
  | 'energy'
  | 'trading'
  | 'pharma'
  | 'cyber'
  | 'reit'

export type Screen = 'title' | 'howto' | 'play' | 'goal'

export type StageId = 0 | 1 | 2 | 3 | 4

export interface ModeDef {
  id: ModeId
  name: string
  tagline: string
  detail: string
  cash: number
  salary: number
  bonus: number
  marginEnabled: boolean
  sideIncome: boolean
  nisaYearly: number
}

export interface StockDef {
  ticker: string
  name: string
  shortName: string
  sector: Sector
  sectorLabel: string
  startPrice: number
  dividendYield: number
  volatility: 1 | 2 | 3 | 4 | 5
  description: string
  lotHint: string
}

export interface TileDef {
  index: number
  kind: TileKind
  label: string
  icon: string
  stage: StageId
}

export interface Holding {
  ticker: string
  shares: number
  avgCost: number
  account: AccountType
}

export interface PricePoint {
  turn: number
  price: number
}

export interface AssetPoint {
  turn: number
  age: number
  total: number
  cash: number
  stocks: number
}

export interface ChoiceOption {
  id: string
  label: string
  hint: string
}

export interface PayoutNotice {
  title: string
  body: string
  highlight: string
}

export interface PendingEvent {
  kind: 'news' | 'life' | 'chance' | 'payday' | 'bonus' | 'quiet' | 'margin' | 'salary'
  title: string
  body: string
  flavor?: string
  choices?: ChoiceOption[]
  payload?: Record<string, string | number | boolean>
}

export interface GameLog {
  turn: number
  text: string
}

export interface GameState {
  mode: ModeId
  position: number
  age: number
  turn: number
  cash: number
  salary: number
  bonus: number
  marginEnabled: boolean
  marginDebt: number
  companyMood: CompanyMood
  payoutNotice: PayoutNotice | null
  nisaUsedLifetime: number
  nisaUsedYear: number
  nisaYearly: number
  holdings: Holding[]
  prices: Record<string, number>
  history: Record<string, PricePoint[]>
  assets: AssetPoint[]
  logs: GameLog[]
  married: boolean
  homeowner: boolean
  certified: boolean
  sideJob: boolean
  lastDividend: number
  bestHitTicker: string | null
  bestHitGain: number
  pending: PendingEvent | null
  lastRoll: number | null
  finished: boolean
}

export interface HighScore {
  id: string
  date: string
  mode: ModeId
  total: number
  rank: string
  dividendAnnual: number
  turns: number
}

export interface PlayRecord {
  id: string
  date: string
  mode: ModeId
  total: number
  rank: string
  typeName: string
}
