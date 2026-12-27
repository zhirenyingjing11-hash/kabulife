import { useMemo, useState } from 'react'
import { STOCKS, getStock } from '../data/stocks'
import {
  buyShares,
  canUnlockMargin,
  holdingValue,
  marginBuyingPower,
  marginUnlockHint,
  maxBuyShares,
  nisaRemaining,
  sellShares,
  unlockMargin,
  unrealizedPnl,
  unrealizedPnlPct,
  maintenanceRatio,
  MAINTENANCE_WARN,
} from '../game/engine'
import { pct, signedYen, yen } from '../game/format'
import type { AccountType, GameState, Sector } from '../types'
import { PortfolioHud } from './PortfolioHud'

interface TradePanelProps {
  state: GameState
  onChange: (next: GameState) => void
  locked: boolean
  compact?: boolean
  hideSummary?: boolean
}

const SECTORS: { id: Sector | 'all'; label: string }[] = [
  { id: 'all', label: 'すべて' },
  { id: 'defense', label: '防衛' },
  { id: 'space', label: '宇宙' },
  { id: 'bank', label: '銀行' },
  { id: 'food', label: '食品' },
  { id: 'semicon', label: '半導体' },
  { id: 'entame', label: 'エンタメ' },
  { id: 'index', label: '指数' },
  { id: 'energy', label: '電力' },
  { id: 'trading', label: '商社' },
  { id: 'pharma', label: '医薬' },
  { id: 'cyber', label: '防衛IT' },
]

export function TradePanel({ state, onChange, locked, compact = false, hideSummary = false }: TradePanelProps) {
  const [account, setAccount] = useState<AccountType>('nisa')
  const [tab, setTab] = useState<'held' | 'all'>('all')
  const [sector, setSector] = useState<Sector | 'all'>('all')
  const [selected, setSelected] = useState(STOCKS[0]?.ticker ?? '701K')
  const [message, setMessage] = useState('')
  const stock = getStock(selected)
  const price = state.prices[selected]
  const activeHold = state.holdings.find((item) => item.ticker === selected && item.account === account)
  const ratio = maintenanceRatio(state)

  const rows = useMemo(() => {
    return STOCKS.filter((item) => {
      if (sector !== 'all' && item.sector !== sector) return false
      if (tab === 'held') return state.holdings.some((holding) => holding.ticker === item.ticker)
      return true
    })
  }, [sector, tab, state.holdings])

  function tradeBuy(shares: number) {
    if (locked) return
    const result = buyShares(state, selected, shares, account)
    setMessage(result.error ?? `${stock.shortName}を${shares}株注文しました。`)
    if (!result.error) onChange(result.state)
  }

  function tradeSell(shares: number) {
    if (locked) return
    const result = sellShares(state, selected, shares, account)
    setMessage(result.error ?? `${stock.shortName}を決済しました。`)
    if (!result.error) onChange(result.state)
  }

  return (
    <aside className={`flex h-full min-h-0 flex-col bg-[#fffaf1] ${compact ? 'rounded-2xl p-2' : 'rounded-3xl p-3 shadow-xl'}`}>
      <div className="shrink-0 space-y-2">
        {compact ? (
          <p className="text-[11px] text-slate-500">残りNISA枠 {yen(nisaRemaining(state))}</p>
        ) : (
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#c44536]">PORTFOLIO</p>
              <h2 className="text-lg font-black text-[#1b2a4a]">株式トレード</h2>
            </div>
            <p className="text-[11px] text-slate-500">残りNISA枠 {yen(nisaRemaining(state))}</p>
          </div>
        )}
        {hideSummary ? null : <PortfolioHud state={state} compact />}
        {ratio !== null && ratio < MAINTENANCE_WARN ? (
          <p className="rounded-xl bg-[#c44536] px-3 py-2 text-xs font-bold text-white">
            追証注意：維持率 {pct(ratio, 0)}。30%を割ると信用建玉が強制決済されます。
          </p>
        ) : null}
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              ['nisa', 'NISA'],
              ['tokutei', '特定口座'],
              ['margin', '信用取引'],
            ] as const
          ).map(([id, label]) => {
            const lockedMargin = id === 'margin' && !state.marginEnabled
            return (
              <button
                key={id}
                type="button"
                title={lockedMargin ? marginUnlockHint(state) : label}
                onClick={() => {
                  if (lockedMargin) {
                    setMessage(marginUnlockHint(state))
                    return
                  }
                  setAccount(id)
                }}
                className={`rounded-full px-2 py-2 text-xs font-bold ${
                  account === id ? 'bg-[#1b2a4a] text-white' : 'bg-[#efe2c8] text-[#1b2a4a]'
                } ${lockedMargin ? 'opacity-60' : ''}`}
              >
                {lockedMargin ? '信用🔒' : label}
              </button>
            )
          })}
        </div>
        {account === 'margin' ? (
          <p className="text-[11px] text-slate-500">
            レバレッジ最大3倍。信用余力 {yen(marginBuyingPower(state))} ／ 買いは「買い建て」、売りは「決済」です。
          </p>
        ) : null}
        {!state.marginEnabled && !compact ? (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f4ead7] px-2 py-1">
            <p className="text-[11px] text-slate-600">{marginUnlockHint(state)}</p>
            {canUnlockMargin(state) ? (
              <button
                type="button"
                onClick={() => onChange(unlockMargin(state))}
                className="shrink-0 rounded-full bg-[#c44536] px-2 py-1 text-[11px] font-bold text-white"
              >
                解放する
              </button>
            ) : null}
          </div>
        ) : null}
        <div className="flex gap-1">
          <button type="button" onClick={() => setTab('held')} className={`flex-1 rounded-full py-1.5 text-xs font-bold ${tab === 'held' ? 'bg-[#c44536] text-white' : 'bg-[#efe2c8]'}`}>
            保有中
          </button>
          <button type="button" onClick={() => setTab('all')} className={`flex-1 rounded-full py-1.5 text-xs font-bold ${tab === 'all' ? 'bg-[#c44536] text-white' : 'bg-[#efe2c8]'}`}>
            全銘柄
          </button>
        </div>
        <div className="flex gap-1 overflow-x-auto pb-1">
          {SECTORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSector(item.id)}
              className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-bold ${sector === item.id ? 'bg-[#1b2a4a] text-white' : 'bg-[#f4ead7]'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 min-h-[8.5rem] flex-1 overflow-y-auto">
        {tab === 'held' && state.holdings.length === 0 ? (
          <p className="rounded-xl bg-[#f4ead7] p-3 text-sm text-slate-600">まだ保有株はありません。全銘柄から選べます。</p>
        ) : null}
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-[#fffaf1] text-slate-500">
            <tr>
              <th className="py-1 font-bold">銘柄</th>
              <th className="py-1 text-right font-bold">株価</th>
              <th className="py-1 text-right font-bold">保有</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const lots = state.holdings.filter((holding) => holding.ticker === item.ticker)
              const shares = lots.reduce((sum, holding) => sum + holding.shares, 0)
              const value = lots.reduce((sum, holding) => sum + holdingValue(state, holding), 0)
              const pnl = lots.reduce((sum, holding) => sum + unrealizedPnl(state, holding), 0)
              const cost = lots.reduce((sum, holding) => sum + holding.avgCost * holding.shares, 0)
              return (
                <tr
                  key={item.ticker}
                  onClick={() => setSelected(item.ticker)}
                  className={`cursor-pointer border-t border-[#efe2c8] ${selected === item.ticker ? 'bg-white' : ''}`}
                >
                  <td className="py-1.5 pr-2">
                    <p className="font-bold text-[#1b2a4a]">{item.shortName}</p>
                    <p className="text-[10px] text-slate-500">{item.ticker} ・ {item.sectorLabel}</p>
                    {shares > 0 ? (
                      <p className="text-[10px] text-slate-600">
                        平均 {yen(cost / shares)} ／ 評価 {yen(value)} ／{' '}
                        <span className={pnl >= 0 ? 'text-[#2f8f62]' : 'text-[#c44536]'}>
                          {signedYen(pnl)}（{pct(cost === 0 ? 0 : pnl / cost)}）
                        </span>
                      </p>
                    ) : null}
                  </td>
                  <td className="py-1.5 text-right font-black">{yen(state.prices[item.ticker])}</td>
                  <td className="py-1.5 text-right">{shares > 0 ? `${shares}株` : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {tab === 'held'
          ? state.holdings.map((holding) => (
              <button
                key={`${holding.ticker}-${holding.account}`}
                type="button"
                onClick={() => {
                  setSelected(holding.ticker)
                  setAccount(holding.account)
                }}
                className="mt-1 w-full rounded-xl bg-[#f4ead7] px-2 py-1.5 text-left text-[11px]"
              >
                {getStock(holding.ticker).shortName} ・ {holding.account === 'nisa' ? 'NISA' : holding.account === 'margin' ? '信用' : '特定'} ・ {holding.shares}株 ・ 平均 {yen(holding.avgCost)} ・ 評価 {yen(holdingValue(state, holding))} ・{' '}
                <span className={unrealizedPnl(state, holding) >= 0 ? 'text-[#2f8f62]' : 'text-[#c44536]'}>
                  {signedYen(unrealizedPnl(state, holding))}（{pct(unrealizedPnlPct(state, holding))}）
                </span>
              </button>
            ))
          : null}
      </div>

      <div className="mt-2 shrink-0 rounded-2xl border border-[#e2d3b4] bg-white p-2">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-black text-[#1b2a4a]">
            {stock.shortName} <span className="text-xs font-bold text-slate-500">{yen(price)}</span>
          </p>
          <p className="text-[11px] text-slate-500">
            {activeHold ? `${activeHold.shares}株 / 平均${yen(activeHold.avgCost)}` : 'この口座は未保有'}
          </p>
        </div>
        {activeHold ? (
          <p className="text-[11px] text-slate-600">
            評価額 {yen(holdingValue(state, activeHold))} ／ 含み損益{' '}
            <span className={unrealizedPnl(state, activeHold) >= 0 ? 'text-[#2f8f62]' : 'text-[#c44536]'}>
              {signedYen(unrealizedPnl(state, activeHold))}（{pct(unrealizedPnlPct(state, activeHold))}）
            </span>
          </p>
        ) : null}
        <div className="mt-2 grid grid-cols-3 gap-1">
          <button type="button" disabled={locked} onClick={() => tradeBuy(1)} className="rounded-lg bg-[#2f8f62] py-2 text-xs font-bold text-white disabled:opacity-40">
            {account === 'margin' ? '1株建' : '1株買う'}
          </button>
          <button type="button" disabled={locked} onClick={() => tradeBuy(10)} className="rounded-lg bg-[#2f8f62] py-2 text-xs font-bold text-white disabled:opacity-40">
            {account === 'margin' ? '10株建' : '10株買う'}
          </button>
          <button type="button" disabled={locked} onClick={() => tradeBuy(maxBuyShares(state, selected, account))} className="rounded-lg bg-[#1b2a4a] py-2 text-xs font-bold text-white disabled:opacity-40">
            全力
          </button>
          <button type="button" disabled={locked || !activeHold} onClick={() => tradeSell(1)} className="rounded-lg bg-[#c44536] py-2 text-xs font-bold text-white disabled:opacity-40">
            {account === 'margin' ? '1株決済' : '1株売る'}
          </button>
          <button type="button" disabled={locked || !activeHold} onClick={() => tradeSell(10)} className="rounded-lg bg-[#c44536] py-2 text-xs font-bold text-white disabled:opacity-40">
            {account === 'margin' ? '10株決済' : '10株売る'}
          </button>
          <button type="button" disabled={locked || !activeHold} onClick={() => tradeSell(activeHold?.shares ?? 0)} className="rounded-lg bg-[#8d2f26] py-2 text-xs font-bold text-white disabled:opacity-40">
            {account === 'margin' ? '全決済' : '全売却'}
          </button>
        </div>
        {message ? <p className="mt-1 truncate text-xs text-[#1b2a4a]">{message}</p> : null}
        {locked ? <p className="mt-1 text-[11px] text-slate-500">移動中やイベント中は売買できません。</p> : null}
      </div>
    </aside>
  )
}
