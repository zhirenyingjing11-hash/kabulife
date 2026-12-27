import { useState } from 'react'
import { buildGoalReport } from '../game/engine'
import { manYen, yen } from '../game/format'
import { getMode } from '../data/modes'
import type { GameState } from '../types'
import { AssetChart } from './AssetChart'

interface GoalScreenProps {
  state: GameState
  onReplay: () => void
  onTitle: () => void
}

export function GoalScreen({ state, onReplay, onTitle }: GoalScreenProps) {
  const report = buildGoalReport(state)
  const [copied, setCopied] = useState(false)

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(report.shareText)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-up">
      <div className="rounded-3xl bg-[#fffaf1] p-6 shadow-xl">
        <p className="text-sm font-bold tracking-widest text-[#c44536]">GOAL</p>
        <h1 className="mt-1 text-3xl font-black text-[#1b2a4a]">FIREゴールに到着</h1>
        <p className="mt-2 text-slate-600">
          {getMode(state.mode).name}として{state.age}歳まで歩きました。
          {report.fire ? ' 配当と資産の両面で、FIRE圏に届いています。' : ' 次の人生では、もう一段上を狙えます。'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#1b2a4a] p-4 text-white">
            <p className="text-xs text-white/70">最終資産</p>
            <p className="text-2xl font-black">{yen(report.total)}</p>
          </div>
          <div className="rounded-2xl bg-[#f4ead7] p-4">
            <p className="text-xs text-slate-500">配当年収</p>
            <p className="text-2xl font-black">{yen(report.dividendAnnual)}</p>
          </div>
          <div className="rounded-2xl bg-[#f4ead7] p-4">
            <p className="text-xs text-slate-500">投資家ランク</p>
            <p className="text-3xl font-black text-[#c44536]">{report.rank}</p>
          </div>
          <div className="rounded-2xl bg-[#f4ead7] p-4">
            <p className="text-xs text-slate-500">最大ヒット銘柄</p>
            <p className="font-black">{report.bestName}</p>
            <p className="text-xs text-slate-500">{state.bestHitGain > 0 ? manYen(state.bestHitGain) : '含み益なし'}</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-[#f4ead7] p-4">
          <p className="text-xs font-bold text-[#c44536]">投資家タイプ診断</p>
          <h2 className="text-xl font-black text-[#1b2a4a]">{report.typeName}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{report.typeDetail}</p>
        </div>

        <div className="mt-5">
          <h3 className="font-black text-[#1b2a4a]">資産推移</h3>
          <AssetChart points={state.assets} />
        </div>

        <pre className="mt-5 overflow-x-auto rounded-2xl bg-[#1b2a4a] p-4 text-sm text-[#f4ead7]">{report.shareText}</pre>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={copyShare} className="rounded-full bg-[#c44536] px-5 py-3 font-bold text-white">
            {copied ? 'コピーしました' : 'Xシェア用テキストをコピー'}
          </button>
          <button type="button" onClick={onReplay} className="rounded-full bg-[#1b2a4a] px-5 py-3 font-bold text-white">
            リプレイ
          </button>
          <button type="button" onClick={onTitle} className="rounded-full bg-[#efe2c8] px-5 py-3 font-bold text-[#1b2a4a]">
            タイトルへ
          </button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          結果は学習・娯楽用です。実際の投資判断には使わないでください。
        </p>
      </div>
    </div>
  )
}
