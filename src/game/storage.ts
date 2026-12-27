import type { HighScore, ModeId, PlayRecord } from '../types'

const SCORE_KEY = 'kabulife.highscores.v1'
const HISTORY_KEY = 'kabulife.history.v1'
const AUTO_TRADE_KEY = 'kabulife.autoTradeModal.v1'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function loadHighScores(): HighScore[] {
  return readJson<HighScore[]>(SCORE_KEY, [])
}

export function loadHistory(): PlayRecord[] {
  return readJson<PlayRecord[]>(HISTORY_KEY, [])
}

export function saveResult(entry: {
  mode: ModeId
  total: number
  rank: string
  dividendAnnual: number
  turns: number
  typeName: string
}): { scores: HighScore[]; history: PlayRecord[] } {
  const date = new Date().toISOString()
  const id = `${Date.now()}`
  const scores = [
    {
      id,
      date,
      mode: entry.mode,
      total: entry.total,
      rank: entry.rank,
      dividendAnnual: entry.dividendAnnual,
      turns: entry.turns,
    },
    ...loadHighScores(),
  ]
    .sort((a, b) => b.total - a.total)
    .slice(0, 8)

  const history = [
    {
      id,
      date,
      mode: entry.mode,
      total: entry.total,
      rank: entry.rank,
      typeName: entry.typeName,
    },
    ...loadHistory(),
  ].slice(0, 12)

  localStorage.setItem(SCORE_KEY, JSON.stringify(scores))
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  return { scores, history }
}

export function loadAutoTradeModal(): boolean {
  const raw = localStorage.getItem(AUTO_TRADE_KEY)
  if (raw === null) return true
  return raw === '1'
}

export function saveAutoTradeModal(enabled: boolean): void {
  localStorage.setItem(AUTO_TRADE_KEY, enabled ? '1' : '0')
}

export function modeLabel(mode: ModeId): string {
  if (mode === 'steady') return '堅実サラリーマン'
  if (mode === 'sidejob') return '兼業投資家'
  return 'ハイリスク挑戦'
}
