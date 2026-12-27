import { getStock } from '../data/stocks'
import { portfolioPnl, portfolioPnlPct, priceMovers, totalAssets } from '../game/engine'
import { pct, signedYen, yen } from '../game/format'
import type { GameState } from '../types'
import { TradePanel } from './TradePanel'

interface TurnTradeModalProps {
  state: GameState
  autoShow: boolean
  onChange: (next: GameState) => void
  onAutoShow: (enabled: boolean) => void
  onClose: () => void
  onRoll: () => void
}

export function TurnTradeModal({ state, autoShow, onChange, onAutoShow, onClose, onRoll }: TurnTradeModalProps) {
  const movers = priceMovers(state)
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1b2a4a]/60 p-2 sm:items-center sm:p-4">
      <div className="flex h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[#fffaf1] shadow-2xl">
        <div className="flex items-start justify-between gap-3 px-4 pt-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#c44536]">TURN TRADE</p>
            <h2 className="text-xl font-black text-[#1b2a4a]">今ターンの株式トレード</h2>
          </div>
          <button type="button" onClick={onClose} className="text-sm font-bold text-[#1b2a4a]">
            閉じる
          </button>
        </div>
        <div className="shrink-0 px-4 pt-2">
          <p className="text-xs font-bold text-[#1b2a4a]">
            総資産 {yen(totalAssets(state))} ／ 現金 {yen(state.cash)} ／ 含み損益 {signedYen(portfolioPnl(state))}（{pct(portfolioPnlPct(state))}）
          </p>
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {movers.map((mover) => (
              <div key={mover.ticker} className="shrink-0 rounded-xl bg-[#f4ead7] px-2 py-1 text-xs">
                <span className="font-bold">{getStock(mover.ticker).shortName}</span>{' '}
                <span className={mover.change >= 0 ? 'text-[#2f8f62]' : 'text-[#c44536]'}>{pct(mover.change)}</span>
                <span className="text-slate-500"> {yen(state.prices[mover.ticker])}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="min-h-[220px] flex-1 overflow-hidden px-2 py-2">
          <TradePanel state={state} onChange={onChange} locked={false} compact hideSummary />
        </div>
        <div className="space-y-2 border-t border-[#e2d3b4] px-4 py-3">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={autoShow} onChange={(event) => onAutoShow(event.target.checked)} />
            毎ターン自動表示 ON/OFF
          </label>
          <button type="button" onClick={onRoll} className="w-full rounded-full bg-[#c44536] py-3 font-black text-white">
            そのままルーレットを回す
          </button>
        </div>
      </div>
    </div>
  )
}
