import type { Sector } from '../types'

export interface NewsEvent {
  id: string
  title: string
  body: string
  flavor: string
  shocks: Partial<Record<Sector, number>>
  market: number
}

export interface LifeEvent {
  id: string
  title: string
  body: string
  flavor: string
  choices: {
    id: string
    label: string
    hint: string
  }[]
}

export interface ChanceEvent {
  id: string
  title: string
  body: string
  flavor: string
}

export const NEWS_EVENTS: NewsEvent[] = [
  {
    id: 'upgrade',
    title: '業績の上方修正ラッシュ',
    body: '複数の企業が通期見通しを引き上げました。半導体と商社に買いが集まり、市場全体も少し明るくなっています。',
    flavor: '決算シーズンの朝は、証券アプリを開く手が少し速くなる。',
    shocks: { semicon: 0.08, trading: 0.05, defense: 0.03 },
    market: 0.02,
  },
  {
    id: 'rate-hike',
    title: '日銀が追加利上げを決定',
    body: '政策金利の引き上げで銀行の利ざや改善期待が高まる一方、借入の多い成長株とREITには逆風です。',
    flavor: '金利が動く日は、配当株の見え方が変わる。',
    shocks: { bank: 0.07, reit: -0.06, semicon: -0.04, space: -0.05, energy: -0.03 },
    market: -0.01,
  },
  {
    id: 'rate-cut',
    title: '世界的な利下げ観測',
    body: '景気減速への配慮から利下げ期待が広がり、成長株と不動産が買われました。銀行株は上値が重くなっています。',
    flavor: 'お金が緩むと、未来の利益が高く評価されやすい。',
    shocks: { bank: -0.04, semicon: 0.06, space: 0.05, entame: 0.03 },
    market: 0.015,
  },
  {
    id: 'ai-boom',
    title: '生成AIブームが再燃',
    body: '新しいAIサービスの発表が相次ぎ、半導体とサイバーセキュリティに資金が流入。テーマパークなど内需は横ばいです。',
    flavor: '流行の真ん中にいる銘柄は、期待も失望も大きい。',
    shocks: { semicon: 0.12, cyber: 0.08, index: 0.03 },
    market: 0.02,
  },
  {
    id: 'space-defense',
    title: '宇宙・防衛予算の拡大',
    body: '安全保障と宇宙開発の予算が積み増しされ、重工・宇宙ベンチャー・サイバー関連がそろって上昇しました。',
    flavor: '政策テーマは、ニュースの見出しから先に動くことがある。',
    shocks: { defense: 0.1, space: 0.11, cyber: 0.06 },
    market: 0.01,
  },
  {
    id: 'yen-strong',
    title: '円高ショック',
    body: '急速な円高で輸出企業の採算悪化が意識され、商社や半導体が売られました。輸入コストが下がる食品は底堅い動きです。',
    flavor: '為替は、持っている株の国籍以上に効いてくる。',
    shocks: { trading: -0.07, semicon: -0.06, defense: -0.04, food: 0.03, index: -0.03 },
    market: -0.02,
  },
  {
    id: 'yen-weak',
    title: '円安がさらに進行',
    body: '円安で海外売上の大きい企業が買われ、米国ETFの円建て評価も押し上げられました。',
    flavor: '円安は追い風にも向かい風にもなる。家計の輸入物価も忘れずに。',
    shocks: { trading: 0.06, semicon: 0.05, index: 0.05, food: -0.02 },
    market: 0.015,
  },
  {
    id: 'crash',
    title: '世界同時株安',
    body: '海外市場の急落が波及し、ほぼすべてのセクターが下落。食品・医薬品などディフェンシブの下げは相対的に小さく済みました。',
    flavor: '暴落の日は、売らない勇気が試される。生活費まで投資していないかが大事。',
    shocks: {
      food: -0.04,
      pharma: -0.05,
      bank: -0.08,
      index: -0.09,
      trading: -0.1,
      semicon: -0.13,
      space: -0.16,
      entame: -0.11,
      defense: -0.08,
      cyber: -0.12,
      energy: -0.07,
    },
    market: -0.08,
  },
  {
    id: 'yutai',
    title: '株主優待人気が再燃',
    body: '長期保有の優待拡充を発表する企業が増え、食品など個人に身近な銘柄へ買いが入りました。',
    flavor: '優待はおまけ。本業の稼ぐ力とセットで見るのが大人の楽しみ方。',
    shocks: { food: 0.07, entame: 0.03 },
    market: 0.005,
  },
  {
    id: 'chip-cycle',
    title: '半導体サイクルの回復',
    body: '在庫調整が一巡したとの見方が広がり、AI半導体リーダーを中心に買い戻しが入りました。',
    flavor: 'サイクル産業は、悪いニュースのあとが面白いこともある。',
    shocks: { semicon: 0.09, index: 0.02 },
    market: 0.01,
  },
  {
    id: 'cyber-incident',
    title: '大規模サイバー障害が発生',
    body: '社会インフラで障害が相次ぎ、セキュリティ需要への期待から関連株が急伸。市場全体は一時的にリスクオフです。',
    flavor: '困りごとが増えると、それを防ぐ会社が注目される。',
    shocks: { cyber: 0.1, defense: 0.03 },
    market: -0.015,
  },
  {
    id: 'inbound',
    title: '訪日客が過去最高を更新',
    body: '観光需要の回復でテーマパークと鉄道・消費関連が買われ、街に活気が戻っています。',
    flavor: '身近な景気の手触りが、株価のヒントになることもある。',
    shocks: { entame: 0.08, food: 0.03, trading: 0.02 },
    market: 0.01,
  },
]

export const LIFE_EVENTS: LifeEvent[] = [
  {
    id: 'cert',
    title: '資格取得のチャンス',
    body: '業務に役立つ資格の講座案内が届きました。費用はかかりますが、取れれば給料アップが見込めます。',
    flavor: '自己投資は、いちばん利回りの読みにくい投資かもしれない。',
    choices: [
      { id: 'take', label: '受講して挑戦する', hint: '18万円を支払い、合格なら給料アップ' },
      { id: 'skip', label: '今回は見送る', hint: '現金を温存する' },
    ],
  },
  {
    id: 'jobchange',
    title: '転職の誘い',
    body: '知人から条件のよい話が舞い込みました。年収アップの可能性も、環境変化のリスクもあります。',
    flavor: 'キャリアの選択は、その後の入金力を左右する。',
    choices: [
      { id: 'jump', label: '転職に踏み切る', hint: '給料が大きく上下する可能性' },
      { id: 'stay', label: '今の会社に残る', hint: '安定を優先する' },
    ],
  },
  {
    id: 'side',
    title: '副業の誘い',
    body: '週末にできる小さな仕事の話があります。時間は取られますが、投資の種銭になるかもしれません。',
    flavor: '兼業の強みは、入金力を自分で増やせること。',
    choices: [
      { id: 'start', label: '副業を始めてみる', hint: '当面の臨時収入。本業が忙しいと失敗も' },
      { id: 'decline', label: '本業と投資に集中', hint: '生活リズムを守る' },
    ],
  },
  {
    id: 'marriage',
    title: '結婚のタイミング',
    body: '人生のパートナーと将来の話をしています。お祝いムードの一方、新生活の準備費用も必要です。',
    flavor: '家計がふたりになると、守りと攻めの設計が変わる。',
    choices: [
      { id: 'marry', label: '結婚して新生活へ', hint: '費用はかかるが、世帯収入が増える' },
      { id: 'later', label: 'もう少し先にする', hint: '今は資産形成を優先' },
    ],
  },
  {
    id: 'home',
    title: 'マイホーム購入の相談',
    body: '気になる物件が出ました。頭金を入れるか、賃貸を続けて投資に回すか、大きな分かれ道です。',
    flavor: '住まいは消費でもあり、人生の安定装置でもある。',
    choices: [
      { id: 'buy', label: '頭金を入れて購入', hint: '現金が大きく減るが、毎月の安心感' },
      { id: 'rent', label: '賃貸を続けて投資', hint: '流動性を残して市場に向き合う' },
    ],
  },
  {
    id: 'education',
    title: '教育費の相談',
    body: '家族の学びの機会がやってきました。まとまった支出ですが、将来の選択肢を広げる投資でもあります。',
    flavor: '人生ゲームでは、お金以外のリターンもある。',
    choices: [
      { id: 'pay', label: 'しっかり支援する', hint: '45万円の支出。気持ちは前向きに' },
      { id: 'limit', label: '無理のない範囲で', hint: '20万円に抑える' },
    ],
  },
  {
    id: 'expense',
    title: '臨時出費',
    body: '家電の故障と冠婚葬祭が重なりました。備えがあれば慌てずに済みます。',
    flavor: '生活防衛資金は、投資を続けるための土台。',
    choices: [
      { id: 'cash', label: '現金で支払う', hint: '保有株は売らずに乗り切る' },
      { id: 'sell', label: '一部を売却して払う', hint: '現金が足りなければ株を換金' },
    ],
  },
  {
    id: 'nisa',
    title: '新NISA枠の活用術',
    body: '金融機関のセミナーで、非課税枠の使い方を学びました。今年の枠を意識して動くチャンスです。',
    flavor: '制度を知ることは、個人投資家の立派な武器。',
    choices: [
      { id: 'learn', label: '今年の枠を意識して整える', hint: '少額の配当と、枠の再確認' },
      { id: 'later', label: '今は様子を見る', hint: '無理に動かない' },
    ],
  },
]

export const CHANCE_EVENTS: ChanceEvent[] = [
  {
    id: 'ipo',
    title: 'IPO抽選に当選！',
    body: '話題の新規上場株の抽選に当たりました。初値がどうなるかは、市場の機嫌次第です。',
    flavor: '当たると嬉しい。でも生活費をIPOに全振りしないのがコツ。',
  },
  {
    id: 'yutai-get',
    title: '株主優待が届いた',
    body: '保有銘柄から優待品と案内が届きました。ちょっとした現金相当の喜びです。',
    flavor: '長期で持つ楽しみが、こういう日に顔を出す。',
  },
  {
    id: 'margin-unlock',
    title: '信用取引の口座が開設できた',
    body: '審査を通過し、信用取引が使えるようになりました。レバレッジは諸刃の剣です。',
    flavor: '使えることと、使うべきことは別の話。',
  },
  {
    id: 'side-bonus',
    title: '思わぬ副収入',
    body: '以前手伝った仕事の報酬が振り込まれました。投資の追加資金にできます。',
    flavor: '小さな入金が、複利の種になる。',
  },
  {
    id: 'lottery-miss',
    title: 'IPOは落選…でも学びあり',
    body: '抽選には外れましたが、目論見書を読んだことで事業の見方が少し深まりました。気持ちを切り替えて次へ。',
    flavor: '外れた日こそ、いつもの積立が効いてくる。',
  },
]
