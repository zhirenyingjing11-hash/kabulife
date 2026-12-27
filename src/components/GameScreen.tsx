import { useEffect, useRef, useState } from 'react'
import { BOARD, STAGES } from '../data/board'
import { getMode } from '../data/modes'
import {
  COMPANY_MOODS,
  advancePosition,
  applyChoice,
  clearPayoutNotice,
  closePending,
  marginDeposit,
  marginPositionValue,
  portfolioPnl,
  portfolioPnlPct,
  resolveLanding,
  rollDice,
  stockValue,
  totalAssets,
} from '../game/engine'
import { pct, signedYen, yen } from '../game/format'
import { loadAutoTradeModal, saveAutoTradeModal } from '../game/storage'
import type { GameState } from '../types'
import { EventModal } from './EventModal'
import { GameBoard } from './GameBoard'
import { PayoutModal } from './PayoutModal'
import { Roulette } from './Roulette'
import { TradePanel } from './TradePanel'
import { TurnTradeModal } from './TurnTradeModal'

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
  const [autoTrade, setAutoTrade] = useState(() => loadAutoTradeModal())
  const [turnTradeOpen, setTurnTradeOpen] = useState(false)
  const promptedTurn = useRef<number | null>(null)
  const busy = spinning || hopping || Boolean(state.pending) || Boolean(state.payoutNotice) || state.finished
  const locked = busy || turnTradeOpen
  const tile = BOARD[state.position]
  const stage = STAGES[tile?.stage ?? 0]
  const pnl = portfolioPnl(state)

  useEffect(() => {
    if (!autoTrade || busy) return
    if (promptedTurn.current === state.turn) return
    promptedTurn.current = state.turn
    setTurnTradeOpen(true)
  }, [autoTrade, busy, state.turn])

  async function handleRoll() {
    if (spinning || hopping || state.pending || state.payoutNotice || state.finished) return
    setTurnTradeOpen(false)
    setTradeOpen(false)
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

  function setAuto(enabled: boolean) {
    setAutoTrade(enabled)
    saveAutoTradeModal(enabled)
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 pb-24 lg:pb-4">
      <header className="mb-3 rounded-3xl bg-[#1b2a4a] px-4 py-3 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs tracking-widest text-[#f4c15d]">カブライフ</p>
            <h1 className="text-lg font-black">
              {getMode(state.mode).name} ・ {state.age}歳 ・ {stage?.years}
            </h1>
          </div>
          <p className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">
            自社業績 {COMPANY_MOODS[state.companyMood].label} ・ ターン {state.turn}
          </p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3 lg:grid-cols-6">
          <HudStat label="総資産" value={yen(totalAssets(state))} />
          <HudStat label="現金" value={yen(state.cash)} />
          <HudStat label="株式評価額" value={yen(stockValue(state))} />
          <HudStat label="含み損益" value={`${signedYen(pnl)} ${pct(portfolioPnlPct(state))}`} />
          {state.marginEnabled || state.marginDebt > 0 ? (
            <>
              <HudStat label="信用建玉評価" value={yen(marginPositionValue(state))} />
              <HudStat label="保証金" value={yen(marginDeposit(state))} />
            </>
          ) : (
            <HudStat label="信用取引" value="未解放" />
          )}
        </div>
      </header>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.95fr)]">
        <div className="space-y-3">
          <Roulette
            spinning={spinning}
            value={state.lastRoll}
            disabled={busy}
            onRoll={() => void handleRoll()}
          />
          <label className="flex items-center gap-2 rounded-2xl bg-[#fffaf1] px-3 py-2 text-sm text-[#1b2a4a] shadow">
            <input
              type="checkbox"
              checked={autoTrade}
              onChange={(event) => setAuto(event.target.checked)}
            />
            毎ターン自動表示 ON/OFF
          </label>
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
        <div className="hidden lg:block lg:h-[calc(100vh-8.5rem)]">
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
          <div className="absolute inset-x-0 bottom-0 flex h-[92vh] flex-col overflow-hidden rounded-t-3xl bg-[#fffaf1]">
            <div className="flex justify-end px-4 pt-3">
              <button type="button" onClick={() => setTradeOpen(false)} className="font-bold text-[#1b2a4a]">
                閉じる
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <TradePanel state={state} onChange={onChange} locked={busy} />
            </div>
          </div>
        </div>
      ) : null}

      {turnTradeOpen && !busy ? (
        <TurnTradeModal
          state={state}
          autoShow={autoTrade}
          onChange={onChange}
          onAutoShow={setAuto}
          onClose={() => setTurnTradeOpen(false)}
          onRoll={() => void handleRoll()}
        />
      ) : null}

      {state.pending ? (
        <EventModal
          event={state.pending}
          onChoice={(id) => onChange(applyChoice(state, id))}
          onClose={() => onChange(closePending(state))}
        />
      ) : null}

      {!state.pending && state.payoutNotice ? (
        <PayoutModal notice={state.payoutNotice} onClose={() => onChange(clearPayoutNotice(state))} />
      ) : null}
    </div>
  )
}

function HudStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/10 px-2 py-1">
      <p className="text-[10px] text-white/70">{label}</p>
      <p className="font-black">{value}</p>
    </div>
  )
}
