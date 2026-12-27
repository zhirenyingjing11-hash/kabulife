import { MODES } from '../data/modes'
import { loadHighScores, loadHistory, modeLabel } from '../game/storage'
import { manYen, yen } from '../game/format'
import type { ModeId } from '../types'

interface TitleScreenProps {
  onStart: (mode: ModeId) => void
  onHowTo: () => void
}

export function TitleScreen({ onStart, onHowTo }: TitleScreenProps) {
  const scores = loadHighScores()
  const history = loadHistory()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 animate-fade-up">
      <header className="text-center text-white">
        <p className="text-sm font-bold tracking-[0.3em] text-[#f4c15d]">STOCK × LIFE GAME</p>
        <h1 className="mt-2 text-4xl font-black sm:text-6xl">カブライフ</h1>
        <p className="mt-3 text-lg text-[#f4ead7]">株を育てて、人生を進める。配当も、暴落も、ぜんぶ経験値。</p>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => onStart(mode.id)}
            className="rounded-3xl border border-white/20 bg-[#fffaf1] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
          >
            <p className="text-xs font-bold tracking-widest text-[#c44536]">START MODE</p>
            <h2 className="mt-1 text-xl font-black text-[#1b2a4a]">{mode.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{mode.tagline}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{mode.detail}</p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl bg-[#f4ead7] p-2">
                <dt className="text-xs text-slate-500">初期資金</dt>
                <dd className="font-bold">{manYen(mode.cash)}</dd>
              </div>
              <div className="rounded-xl bg-[#f4ead7] p-2">
                <dt className="text-xs text-slate-500">給料日の手取り</dt>
                <dd className="font-bold">{manYen(mode.salary)}</dd>
              </div>
            </dl>
          </button>
        ))}
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onHowTo}
          className="rounded-full bg-[#f4c15d] px-6 py-3 font-bold text-[#1b2a4a]"
        >
          あそびかた
        </button>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-[#fffaf1] p-5 shadow">
          <h3 className="font-black text-[#1b2a4a]">ハイスコア</h3>
          {scores.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">まだ記録がありません。最初の人生を始めましょう。</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {scores.map((score, index) => (
                <li key={score.id} className="flex justify-between rounded-xl bg-[#f4ead7] px-3 py-2">
                  <span>
                    {index + 1}位 {modeLabel(score.mode)} / ランク{score.rank}
                  </span>
                  <strong>{yen(score.total)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-3xl bg-[#fffaf1] p-5 shadow">
          <h3 className="font-black text-[#1b2a4a]">プレイ履歴</h3>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">ゴールすると、ここに振り返りが残ります。</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((item) => (
                <li key={item.id} className="rounded-xl bg-[#f4ead7] px-3 py-2">
                  {modeLabel(item.mode)} ・ {item.typeName} ・ {yen(item.total)} ・ ランク{item.rank}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-[#1b2a4a]/80">
        カブライフは学習と娯楽のためのシミュレーションです。実在の銘柄推奨や投資助言ではありません。
        ゲーム内の株価・配当・税制はわかりやすさのために簡略化しています。
      </p>
    </div>
  )
}
