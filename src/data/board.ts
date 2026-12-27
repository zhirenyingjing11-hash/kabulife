import type { StageId, TileDef, TileKind } from '../types'

export const STAGES: { id: StageId; name: string; years: string; color: string }[] = [
  { id: 0, name: '新社会人', years: '20代前半', color: '#3d8bfd' },
  { id: 1, name: '仕事ざかり前夜', years: '20代後半', color: '#2bb673' },
  { id: 2, name: '家庭とキャリア', years: '30代', color: '#e0a100' },
  { id: 3, name: '資産形成の本番', years: '40代', color: '#e07a3d' },
  { id: 4, name: 'FIREゴールへ', years: '50代', color: '#c44536' },
]

const KIND_META: Record<TileKind, { label: string; icon: string }> = {
  start: { label: 'スタート', icon: '🚩' },
  payday: { label: '給料日', icon: '💴' },
  bonus: { label: 'ボーナス', icon: '🎁' },
  news: { label: 'マーケット', icon: '📰' },
  life: { label: '人生イベント', icon: '🃏' },
  chance: { label: 'チャンス', icon: '✨' },
  quiet: { label: 'ひと休み', icon: '☕' },
  goal: { label: 'FIREゴール', icon: '🏁' },
}

const SEQUENCE: TileKind[] = [
  'start',
  'quiet',
  'payday',
  'news',
  'life',
  'chance',
  'payday',
  'news',
  'life',
  'bonus',
  'news',
  'payday',
  'life',
  'chance',
  'news',
  'payday',
  'life',
  'news',
  'bonus',
  'chance',
  'payday',
  'news',
  'life',
  'payday',
  'news',
  'life',
  'chance',
  'bonus',
  'news',
  'payday',
  'life',
  'news',
  'chance',
  'payday',
  'life',
  'bonus',
  'news',
  'payday',
  'life',
  'chance',
  'news',
  'payday',
  'bonus',
  'life',
  'news',
  'chance',
  'payday',
  'news',
  'life',
  'payday',
  'quiet',
  'goal',
]

export function ageForPosition(index: number, total = SEQUENCE.length): number {
  return 22 + Math.round((index / (total - 1)) * 33)
}

export function stageForAge(age: number): StageId {
  if (age <= 24) return 0
  if (age <= 29) return 1
  if (age <= 39) return 2
  if (age <= 49) return 3
  return 4
}

function stageFor(index: number, total: number): StageId {
  return stageForAge(ageForPosition(index, total))
}

export const BOARD: TileDef[] = SEQUENCE.map((kind, index) => ({
  index,
  kind,
  label: KIND_META[kind].label,
  icon: KIND_META[kind].icon,
  stage: stageFor(index, SEQUENCE.length),
}))

export const BOARD_SIZE = BOARD.length
export const GOAL_INDEX = BOARD_SIZE - 1

export const BOARD_COLS = 6

export function tileCoord(index: number): { col: number; row: number } {
  const row = Math.floor(index / BOARD_COLS)
  const colInRow = index % BOARD_COLS
  const col = row % 2 === 0 ? colInRow : BOARD_COLS - 1 - colInRow
  return { col, row }
}

export const BOARD_ROWS = Math.ceil(BOARD_SIZE / BOARD_COLS)
