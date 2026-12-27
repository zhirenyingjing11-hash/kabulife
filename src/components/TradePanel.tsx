import { useMemo, useState } from 'react'
import { STOCKS, getStock } from '../data/stocks'
import {
  annualDividend,
  buyShares,
  holdingValue,
  maxBuyShares,
  nisaRemaining,
  sellShares,
  stockValue,
  totalAssets,
  unrealizedPnl,
} from '../game/engine'
import { pct, signedYen, yen } from '../game/format'
import type { AccountType, GameState } from '../types'
import { AssetChart } from './AssetChart'
import { Sparkline } from './Sparkline'

interface TradePanelProps {
  state: GameState
  onChange: (next: GameState) => void
  locked: boolean
}

export function TradePanel({ state, onChange, locked }: TradePanelProps) {
  const [account, setAccount] = useState<AccountType>('nisa')
  const [selected, setSelected] = useState(STOCKS[0]?.ticker ?? '701K')
  const [message, setMessage] = useState('')
  const stock = getStock(selected)
  const price = state.prices[selected]
  const history = (state.history[selected] ?? []).map((point) => point.price)
  const nisaHold = state.holdings.find((item) => item.ticker === selected && item.account === 'nisa')
  const tokuHold = state.holdings.find((item) => item.ticker === selected && item.account === 'tokutei')
  const activeHold = account === 'nisa' ? nisaHold : tokuHold

  const totals = useMemo(
    () => ({
      assets: totalAssets(state),
      stocks: stockValue(state),
      dividend: annualDividend(state),
    }),
    [state],
  )

  function tradeBuy(shares: number) {
    if (locked) return
    const result = buyShares(state, selected, shares, account)
    setMessage(result.error ?? `${stock.shortName}を${shares}株買いました。`)
    if (!result.error) onChange(result.state)
  }

  function tradeSell(shares: number) {
    if (locked) return
    const result = sellShares(state, selected, shares, account)
    setMessage(result.error ?? `${stock.shortName}を売却しました。`)
    if (!result.error) onChange(result.state)
  }

  return (
    <aside className="flex h-full flex-col gap-3 overflow-y-auto rounded-3xl bg-[#fffaf1] p-4 shadow-xl">
      <div>
        <p className="text-xs font-bold tracking-widest text-[#c44536]">PORTFOLIO</p>
        <h2 className="text-xl font-black text-[#1b2a4a]">株式トレード</h2>
        <p className="mt-1 text-xs text-slate-500">ルーレットの前に売買できます。特定口座の利益と配当には約20%課税。</p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-2xl bg-[#1b2a4a] p-3 text-white">
          <p className="text-xs text-white/70">総資産</p>
          <p className="font-black">{yen(totals.assets)}</p>
        </div>
        <div className="rounded-2xl bg-[#f4ead7] p-3">
          <p className="text-xs text-slate-500">現金</p>
          <p className="font-black">{yen(state.cash)}</p>
        </div>
        <div className="rounded-2xl bg-[#f4ead7] p-3">
          <p className="text-xs text-slate-500">株式評価</p>
          <p className="font-black">{yen(totals.stocks)}</p>
        </div>
        <div className="rounded-2xl bg-[#f4ead7] p-3">
          <p className="text-xs text-slate-500">配当年収の目安</p>
          <p className="font-black">{yen(totals.dividend)}</p>
        </div>
      </div>

      <AssetChart points={state.assets} height={120} />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setAccount('nisa')}
          className={`flex-1 rounded-full px-3 py-2 text-sm font-bold ${account === 'nisa' ? 'bg-[#2f8f62] text-white' : 'bg-[#efe2c8]'}`}
        >
          NISA（非課税）
        </button>
        <button
          type="button"
          onClick={() => setAccount('tokutei')}
          className={`flex-1 rounded-full px-3 py-2 text-sm font-bold ${account === 'tokutei' ? 'bg-[#1b2a4a] text-white' : 'bg-[#efe2c8]'}`}
        >
          特定口座
        </button>
      </div>
      <p className="text-xs text-slate-500">
        残りNISA枠 {yen(nisaRemaining(state))} ／ 信用取引 {state.marginEnabled ? '利用可' : '未解放'}
        {state.marginDebt > 0 ? ` ／ 信用残 ${yen(state.marginDebt)}` : ''}
      </p>

      <div className="space-y-2">
        {STOCKS.map((item) => {
          const last = state.prices[item.ticker]
          const prev = state.history[item.ticker]?.at(-2)?.price ?? item.startPrice
          const change = (last - prev) / prev
          const owned = state.holdings
            .filter((holding) => holding.ticker === item.ticker)
            .reduce((sum, holding) => sum + holding.shares, 0)
          return (
            <button
              key={item.ticker}
              type="button"
              onClick={() => setSelected(item.ticker)}
              className={`flex w-full items-center gap-2 rounded-2xl border px-3 py-2 text-left ${
                selected === item.ticker ? 'border-[#c44536] bg-white' : 'border-transparent bg-[#f4ead7]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {item.shortName} <span className="text-xs text-slate-500">{item.ticker}</span>
                </p>
                <p className="text-xs text-slate-500">
                  {item.sectorLabel} ・ 配当{(item.dividendYield * 100).toFixed(1)}% ・ 変動{'★'.repeat(item.volatility)}
                </p>
              </div>
              <Sparkline values={(state.history[item.ticker] ?? []).map((point) => point.price)} />
              <div className="w-20 text-right">
                <p className="text-sm font-black">{yen(last)}</p>
                <p className={`text-xs ${change >= 0 ? 'text-[#2f8f62]' : 'text-[#c44536]'}`}>{pct(change)}</p>
                {owned > 0 ? <p className="text-[10px] text-slate-500">{owned}株</p> : null}
              </div>
            </button>
          )
        })}
      </div>

      <div className="rounded-2xl border border-[#e2d3b4] bg-white p-3">
        <p className="font-black text-[#1b2a4a]">
          {stock.name} <span className="text-sm font-bold text-slate-500">{stock.ticker}</span>
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{stock.description}</p>
        <p className="mt-1 text-xs text-slate-500">{stock.lotHint}</p>
        <div className="mt-2">
          <Sparkline values={history} width={240} height={40} />
        </div>
        <p className="mt-2 text-lg font-black">{yen(price)}</p>
        {activeHold ? (
          <p className="text-sm text-slate-600">
            保有 {activeHold.shares}株 ／ 平均取得 {yen(activeHold.avgCost)} ／ 評価損益{' '}
            <span className={unrealizedPnl(state, activeHold) >= 0 ? 'text-[#2f8f62]' : 'text-[#c44536]'}>
              {signedYen(unrealizedPnl(state, activeHold))}
            </span>
            ／ 評価額 {yen(holdingValue(state, activeHold))}
          </p>
        ) : (
          <p className="text-sm text-slate-500">この口座では未保有です。</p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" disabled={locked} onClick={() => tradeBuy(1)} className="rounded-xl bg-[#2f8f62] py-2 text-sm font-bold text-white disabled:opacity-40">
            1株買う
          </button>
          <button type="button" disabled={locked} onClick={() => tradeBuy(10)} className="rounded-xl bg-[#2f8f62] py-2 text-sm font-bold text-white disabled:opacity-40">
            10株買う
          </button>
          <button
            type="button"
            disabled={locked}
            onClick={() => tradeBuy(maxBuyShares(state, selected, account))}
            className="rounded-xl bg-[#1b2a4a] py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            全力買い
          </button>
          <button
            type="button"
            disabled={locked || !activeHold}
            onClick={() => tradeSell(1)}
            className="rounded-xl bg-[#c44536] py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            1株売る
          </button>
          <button
            type="button"
            disabled={locked || !activeHold}
            onClick={() => tradeSell(10)}
            className="rounded-xl bg-[#c44536] py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            10株売る
          </button>
          <button
            type="button"
            disabled={locked || !activeHold}
            onClick={() => tradeSell(activeHold?.shares ?? 0)}
            className="rounded-xl bg-[#8d2f26] py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            全売却
          </button>
        </div>
        {message ? <p className="mt-2 text-sm text-[#1b2a4a]">{message}</p> : null}
        {locked ? <p className="mt-2 text-xs text-slate-500">移動中やイベント中は売買できません。</p> : null}
      </div>
    </aside>
  )
}
