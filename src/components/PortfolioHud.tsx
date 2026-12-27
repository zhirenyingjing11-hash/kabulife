import { COMPANY_MOODS, marginDeposit, marginPositionValue, portfolioPnl, portfolioPnlPct, stockValue, totalAssets } from '../game/engine'
import { pct, signedYen, yen } from '../game/format'
import type { GameState } from '../types'

interface PortfolioHudProps {
  state: GameState
  compact?: boolean
}

export function PortfolioHud({ state, compact = false }: PortfolioHudProps) {
  const pnl = portfolioPnl(state)
  const items = [
    { label: '総資産', value: yen(totalAssets(state)) },
    { label: '現金', value: yen(state.cash) },
    { label: '株式評価額', value: yen(stockValue(state)) },
    { label: '含み損益', value: `${signedYen(pnl)}（${pct(portfolioPnlPct(state))}）`, tone: pnl >= 0 ? 'up' : 'down' },
  ]
  if (state.marginEnabled || state.marginDebt > 0) {
    items.push(
      { label: '信用建玉評価', value: yen(marginPositionValue(state)) },
      { label: '保証金', value: yen(marginDeposit(state)) },
    )
  }

  return (
    <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl bg-[#f4ead7] px-3 py-2">
          <p className="text-[11px] text-slate-500">{item.label}</p>
          <p className={`text-sm font-black ${item.tone === 'down' ? 'text-[#c44536]' : item.tone === 'up' ? 'text-[#2f8f62]' : 'text-[#1b2a4a]'}`}>
            {item.value}
          </p>
        </div>
      ))}
      <div className="rounded-2xl bg-[#1b2a4a] px-3 py-2 text-white">
        <p className="text-[11px] text-white/70">自社業績</p>
        <p className="text-sm font-black">{COMPANY_MOODS[state.companyMood].label}</p>
      </div>
    </div>
  )
}
