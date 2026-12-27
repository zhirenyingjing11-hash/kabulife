import { BOARD, BOARD_COLS, BOARD_ROWS, STAGES, tileCoord } from '../data/board'
import type { GameState } from '../types'

interface GameBoardProps {
  state: GameState
  hopping: boolean
}

const TILE_COLORS: Record<string, string> = {
  start: '#1b2a4a',
  payday: '#2f8f62',
  bonus: '#d4a017',
  news: '#3d6cb3',
  life: '#c44536',
  chance: '#8b5cf6',
  quiet: '#8a7a5a',
  goal: '#c44536',
}

function pointFor(index: number): { x: number; y: number } {
  const { col, row } = tileCoord(index)
  const wave = Math.sin((index / BOARD.length) * Math.PI * 4) * 1.1
  return {
    x: 10 + (col / Math.max(1, BOARD_COLS - 1)) * 80 + wave,
    y: 8 + (row / Math.max(1, BOARD_ROWS - 1)) * 84,
  }
}

export function GameBoard({ state, hopping }: GameBoardProps) {
  const token = pointFor(state.position)
  const stage = STAGES[BOARD[state.position]?.stage ?? 0]
  const path = BOARD.map((tile) => {
    const point = pointFor(tile.index)
    return `${point.x},${point.y}`
  }).join(' ')

  return (
    <div className="rounded-3xl bg-[#fffaf1] p-3 shadow-xl sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#c44536]">LIFE BOARD</p>
          <h2 className="text-lg font-black text-[#1b2a4a]">
            {stage?.name}（{stage?.years}）
          </h2>
        </div>
        <div className="flex flex-wrap gap-1">
          {STAGES.map((item) => (
            <span
              key={item.id}
              className="rounded-full px-2 py-1 text-[10px] font-bold text-white"
              style={{ background: item.color }}
            >
              {item.years}
            </span>
          ))}
        </div>
      </div>
      <div className="board-scroll overflow-x-auto">
        <div
          className="relative mx-auto"
          style={{
            width: 'min(100%, 720px)',
            aspectRatio: `${BOARD_COLS} / ${BOARD_ROWS + 0.2}`,
            minWidth: 320,
          }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline
              points={path}
              fill="none"
              stroke="#e2d3b4"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={path}
              fill="none"
              stroke="#f4c15d"
              strokeWidth="2.2"
              strokeDasharray="1.6 1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {BOARD.map((tile) => {
            const point = pointFor(tile.index)
            const current = tile.index === state.position
            return (
              <div
                key={tile.index}
                className={`absolute flex h-[8.6%] w-[12%] min-h-10 min-w-10 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl text-white shadow ${
                  current ? 'ring-4 ring-[#f4c15d]' : ''
                }`}
                style={{ left: `${point.x}%`, top: `${point.y}%`, background: TILE_COLORS[tile.kind] }}
                title={`${tile.index + 1}. ${tile.label}`}
              >
                <span className="text-sm leading-none sm:text-base">{tile.icon}</span>
                <span className="mt-0.5 hidden text-[9px] font-bold sm:block">{tile.label}</span>
              </div>
            )
          })}
          <div
            className={`pointer-events-none absolute z-10 text-2xl ${hopping ? 'token-hop' : ''}`}
            style={{
              left: `${token.x}%`,
              top: `${token.y}%`,
              transform: 'translate(-50%, -118%)',
              transition: 'left 0.25s ease, top 0.25s ease',
            }}
            aria-label="プレイヤーのコマ"
          >
            🧑‍💼
          </div>
        </div>
      </div>
    </div>
  )
}
