import { useState } from 'react'
import { BOARD, STAGES } from '../data/board'
import { getMode } from '../data/modes'
import {
  advancePosition,
  annualDividend,
  applyChoice,
  closePending,
  resolveLanding,
  rollDice,
  totalAssets,
} from '../game/engine'
import { yen } from '../game/format'
import type { GameState } from '../types'
import { EventModal } from './EventModal'
import { GameBoard } from './GameBoard'
import { Roulette } from './Roulette'
import { TradePanel } from './TradePanel'

interface GameScreenProps {
  state: GameState
  onChange: (next: GameState) => void
  onGoal: (next: GameState) => void
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export function GameScreen({ state, onChange, onGoal }: GameScreenProps) {
  const [spinning, setSpinning] = useState(false)
  const [hopping, setHopping] = useState(false)
  const [tradeOpen, setTradeOpen] = useState(false)
  const locked = spinning || hopping || Boolean(state.pending) || state.finished
  const tile = BOARD[state.position]
  const stage = STAGES[tile?.stage ?? 0]

  async function handleRoll() {
    if (locked) return
    setSpinning(true)
    await wait(900)
    const steps = rollDice()
    setSpinning(false)
    setHopping(true)
    let cursor = state
    for (let i = 0; i < steps; i += 1) {
      const nextPos = Math.min(cursor.position + 1, BOARD.length - 1)
      cursor = { ...cursor, position: nextPos, lastRoll: steps }
      onChange(cursor)
      await wait(260)
      if (nextPos >= BOARD.length - 1) break
    }
    const landed = resolveLanding(advancePosition({ ...state, lastRoll: steps }, steps))
    setHopping(false)
    if (landed.finished) onGoal(landed)
    else onChange(landed)
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 pb-24 lg:pb-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-3xl bg-[#1b2a4a] px-4 py-3 text-white">
        <div>
          <p className="text-xs tracking-widest text-[#f4c15d]">カブライフ</p>
          <h1 className="text-lg font-black">
            {getMode(state.mode).name} ・ {state.age}歳 ・ {stage?.years}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <span>現金 {yen(state.cash)}</span>
          <span>総資産 {yen(totalAssets(state))}</span>
          <span>配当目安 {yen(annualDividend(state))}</span>
          <span>ターン {state.turn}</span>
        </div>
      </header>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.9fr)]">
        <div className="space-y-3">
          <Roulette spinning={spinning} value={state.lastRoll} disabled={locked} onRoll={() => void handleRoll()} />
          <GameBoard state={state} hopping={hopping} />
          <div className="rounded-3xl bg-[#fffaf1] p-4 shadow">
            <p className="text-xs font-bold text-[#c44536]">いまのマス</p>
            <p className="font-black text-[#1b2a4a]">
              {tile?.icon} {tile?.label}
            </p>
            <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto text-sm text-slate-600">
              {state.logs.slice(0, 5).map((log, index) => (
                <li key={`${log.turn}-${index}`}>{log.text}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="hidden lg:block lg:h-[calc(100vh-7rem)]">
          <TradePanel state={state} onChange={onChange} locked={locked} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e2d3b4] bg-[#fffaf1] p-3 lg:hidden">
        <button
          type="button"
          onClick={() => setTradeOpen(true)}
          className="w-full rounded-full bg-[#1b2a4a] py-3 font-bold text-white"
        >
          株式トレードを開く
        </button>
      </div>

      {tradeOpen ? (
        <div className="fixed inset-0 z-40 bg-[#1b2a4a]/50 lg:hidden">
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col overflow-hidden rounded-t-3xl bg-[#fffaf1]">
            <div className="flex justify-end px-4 pt-3">
              <button type="button" onClick={() => setTradeOpen(false)} className="font-bold text-[#1b2a4a]">
                閉じる
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <TradePanel state={state} onChange={onChange} locked={locked} />
            </div>
          </div>
        </div>
      ) : null}

      {state.pending ? (
        <EventModal
          event={state.pending}
          onChoice={(id) => onChange(applyChoice(state, id))}
          onClose={() => onChange(closePending(state))}
        />
      ) : null}
    </div>
  )
}
