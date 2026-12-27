interface HowToPlayProps {
  onBack: () => void
}

export function HowToPlay({ onBack }: HowToPlayProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-up">
      <div className="rounded-3xl border border-[#e2d3b4] bg-[#fffaf1] p-6 shadow-xl">
        <p className="text-sm font-bold tracking-widest text-[#c44536]">HOW TO PLAY</p>
        <h1 className="mt-1 text-3xl font-black text-[#1b2a4a]">あそびかた</h1>
        <p className="mt-3 leading-relaxed text-slate-700">
          カブライフは、ルーレットで人生のマスを進みながら株を売買し、配当とニュースに一喜一憂するシミュレーションです。
          ゴールは最終マスの「FIRE」。大きな資産か、配当で暮らせる状態を目指します。
        </p>
        <ol className="mt-5 space-y-3 text-slate-700">
          <li className="rounded-2xl bg-[#f4ead7] p-4">
            <strong>1. 毎ターン、先に売買できる</strong>
            <p className="mt-1 text-sm leading-relaxed">
              毎ターン、ルーレットの前に「今ターンの株式トレード」が開きます。保有中／全銘柄とセクターで絞り込み、その場で売買できます。NISAは非課税、特定口座と信用取引の利益は約20%課税です。信用取引はハイリスク挑戦なら最初から、ほかのモードは総資産300万円かチャンスで解放されます。
            </p>
          </li>
          <li className="rounded-2xl bg-[#f4ead7] p-4">
            <strong>2. ルーレットで1〜6マス進む</strong>
            <p className="mt-1 text-sm leading-relaxed">
              毎ターン定期給与が入り、止まったマスで給料日、マーケットニュース、人生イベント、チャンスが起きます。ボーナスは自社業績（絶好調なら2倍、不振なら半分）で増減します。
            </p>
          </li>
          <li className="rounded-2xl bg-[#f4ead7] p-4">
            <strong>3. 人生の選択が家計を変える</strong>
            <p className="mt-1 text-sm leading-relaxed">
              資格、転職、副業、結婚、マイホーム、教育費、臨時出費、新NISA。どれも正解はひとつではありません。
            </p>
          </li>
          <li className="rounded-2xl bg-[#f4ead7] p-4">
            <strong>4. ゴールで振り返る</strong>
            <p className="mt-1 text-sm leading-relaxed">
              最終資産、配当年収、投資家ランク、タイプ診断、資産グラフが出ます。結果は端末内に保存され、何度でも再挑戦できます。
            </p>
          </li>
        </ol>
        <p className="mt-5 rounded-2xl border border-[#e2d3b4] bg-white p-4 text-sm leading-relaxed text-slate-600">
          このゲームは学習と娯楽のためのシミュレーションです。登場する銘柄・数値・ニュースは架空で、実際の投資助言ではありません。
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 rounded-full bg-[#1b2a4a] px-6 py-3 font-bold text-white"
        >
          タイトルへ戻る
        </button>
      </div>
    </div>
  )
}
