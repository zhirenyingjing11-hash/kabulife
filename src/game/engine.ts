import { BOARD, GOAL_INDEX, ageForPosition } from '../data/board'
import { CHANCE_EVENTS, LIFE_EVENTS, NEWS_EVENTS } from '../data/events'
import { getMode } from '../data/modes'
import { STOCKS, getStock } from '../data/stocks'
import type {
  AccountType,
  GameState,
  Holding,
  ModeId,
  PendingEvent,
  Sector,
} from '../types'

export const TAX_RATE = 0.20315
export const NISA_LIFETIME = 18_000_000
export const MARGIN_RATE = 2
export const MARGIN_INTEREST = 0.028
export const MAINTENANCE_MIN = 0.3

function rand(): number {
  return Math.random()
}

function pick<T>(items: T[]): T {
  return items[Math.floor(rand() * items.length)] as T
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function roundYen(value: number): number {
  return Math.round(value)
}

export function createGame(modeId: ModeId): GameState {
  const mode = getMode(modeId)
  const prices: Record<string, number> = {}
  const history: GameState['history'] = {}
  for (const stock of STOCKS) {
    prices[stock.ticker] = stock.startPrice
    history[stock.ticker] = Array.from({ length: 8 }, (_, index) => {
      const wobble = 1 + Math.sin(index * 1.3 + stock.startPrice) * 0.012 * stock.volatility
      return { turn: index - 7, price: Math.max(50, Math.round(stock.startPrice * wobble)) }
    })
    history[stock.ticker][7] = { turn: 0, price: stock.startPrice }
  }

  const state: GameState = {
    mode: modeId,
    position: 0,
    age: 22,
    turn: 0,
    cash: mode.cash,
    salary: mode.salary,
    bonus: mode.bonus,
    marginEnabled: mode.marginEnabled,
    marginDebt: 0,
    nisaUsedLifetime: 0,
    nisaUsedYear: 0,
    nisaYearly: mode.nisaYearly,
    holdings: [],
    prices,
    history,
    assets: [],
    logs: [{ turn: 0, text: `${mode.name}として、22歳の春にスタートしました。` }],
    married: false,
    homeowner: false,
    certified: false,
    sideJob: mode.sideIncome,
    lastDividend: 0,
    bestHitTicker: null,
    bestHitGain: 0,
    pending: null,
    lastRoll: null,
    finished: false,
  }
  return snapshotAssets(state)
}

export function holdingValue(state: GameState, holding: Holding): number {
  return holding.shares * (state.prices[holding.ticker] ?? 0)
}

export function stockValue(state: GameState): number {
  return state.holdings.reduce((sum, holding) => sum + holdingValue(state, holding), 0)
}

export function totalAssets(state: GameState): number {
  return state.cash + stockValue(state) - state.marginDebt
}

export function unrealizedPnl(state: GameState, holding: Holding): number {
  return (state.prices[holding.ticker] - holding.avgCost) * holding.shares
}

export function annualDividend(state: GameState): number {
  return state.holdings.reduce((sum, holding) => {
    const stock = getStock(holding.ticker)
    return sum + holdingValue(state, holding) * stock.dividendYield
  }, 0)
}

export function buyingPower(state: GameState): number {
  if (!state.marginEnabled) return Math.max(0, state.cash)
  const equity = totalAssets(state)
  const maxPosition = Math.max(0, equity * MARGIN_RATE)
  const room = Math.max(0, maxPosition - stockValue(state))
  return Math.max(0, state.cash + room)
}

export function nisaRemaining(state: GameState): number {
  const yearLeft = Math.max(0, state.nisaYearly - state.nisaUsedYear)
  const lifeLeft = Math.max(0, NISA_LIFETIME - state.nisaUsedLifetime)
  return Math.min(yearLeft, lifeLeft)
}

function findHolding(
  holdings: Holding[],
  ticker: string,
  account: AccountType,
): Holding | undefined {
  return holdings.find((item) => item.ticker === ticker && item.account === account)
}

function upsertBuy(
  holdings: Holding[],
  ticker: string,
  account: AccountType,
  shares: number,
  price: number,
): Holding[] {
  const current = findHolding(holdings, ticker, account)
  if (!current) {
    return [...holdings, { ticker, shares, avgCost: price, account }]
  }
  const totalShares = current.shares + shares
  const avgCost = (current.avgCost * current.shares + price * shares) / totalShares
  return holdings.map((item) =>
    item.ticker === ticker && item.account === account
      ? { ...item, shares: totalShares, avgCost }
      : item,
  )
}

function snapshotAssets(state: GameState): GameState {
  const stocks = stockValue(state)
  const total = state.cash + stocks - state.marginDebt
  const last = state.assets[state.assets.length - 1]
  const point = {
    turn: state.turn,
    age: state.age,
    total,
    cash: state.cash,
    stocks,
  }
  const assets =
    last && last.turn === state.turn ? [...state.assets.slice(0, -1), point] : [...state.assets, point]
  return { ...state, assets }
}

function pushLog(state: GameState, text: string): GameState {
  return { ...state, logs: [{ turn: state.turn, text }, ...state.logs].slice(0, 40) }
}

function updateBestHit(state: GameState): GameState {
  let bestHitTicker = state.bestHitTicker
  let bestHitGain = state.bestHitGain
  for (const holding of state.holdings) {
    const gain = unrealizedPnl(state, holding)
    if (gain > bestHitGain) {
      bestHitGain = gain
      bestHitTicker = holding.ticker
    }
  }
  return { ...state, bestHitTicker, bestHitGain }
}

export function tickMarket(state: GameState, extra?: Partial<Record<Sector, number>>, market = 0): GameState {
  const prices = { ...state.prices }
  const history = { ...state.history }
  for (const stock of STOCKS) {
    const vol = 0.012 * stock.volatility
    const shock = (extra?.[stock.sector] ?? 0) + market
    const drift = (rand() - 0.48) * vol
    const next = clamp(prices[stock.ticker] * (1 + drift + shock), stock.startPrice * 0.25, stock.startPrice * 4.2)
    prices[stock.ticker] = Math.max(50, Math.round(next))
    history[stock.ticker] = [...(history[stock.ticker] ?? []), { turn: state.turn, price: prices[stock.ticker] }].slice(
      -24,
    )
  }
  return updateBestHit({ ...state, prices, history })
}

export function buyShares(
  state: GameState,
  ticker: string,
  shares: number,
  account: AccountType,
): { state: GameState; error?: string } {
  if (shares <= 0) return { state, error: '株数を選んでください。' }
  const price = state.prices[ticker]
  const cost = price * shares
  if (account === 'nisa' && cost > nisaRemaining(state) + 1) {
    return { state, error: 'NISAの非課税枠が足りません。特定口座に切り替えるか、株数を減らしてください。' }
  }
  const power = buyingPower(state)
  if (cost > power + 1) {
    return { state, error: '買付余力が足りません。株数を減らすか、売却して資金を作ってください。' }
  }

  let cash = state.cash
  let marginDebt = state.marginDebt
  if (cost <= cash) {
    cash -= cost
  } else {
    const borrow = cost - cash
    if (!state.marginEnabled) return { state, error: '現金が足りません。' }
    cash = 0
    marginDebt += borrow
  }

  const next: GameState = {
    ...state,
    cash: roundYen(cash),
    marginDebt: roundYen(marginDebt),
    holdings: upsertBuy(state.holdings, ticker, account, shares, price),
    nisaUsedLifetime: account === 'nisa' ? state.nisaUsedLifetime + cost : state.nisaUsedLifetime,
    nisaUsedYear: account === 'nisa' ? state.nisaUsedYear + cost : state.nisaUsedYear,
  }
  const stock = getStock(ticker)
  return {
    state: snapshotAssets(
      pushLog(next, `${stock.shortName}を${shares}株、${account === 'nisa' ? 'NISA' : '特定口座'}で購入。`),
    ),
  }
}

export function sellShares(
  state: GameState,
  ticker: string,
  shares: number,
  account: AccountType,
): { state: GameState; error?: string } {
  const holding = findHolding(state.holdings, ticker, account)
  if (!holding || holding.shares <= 0) return { state, error: 'この口座に保有がありません。' }
  const qty = Math.min(shares, holding.shares)
  if (qty <= 0) return { state, error: '株数を選んでください。' }

  const price = state.prices[ticker]
  const proceeds = price * qty
  const gain = (price - holding.avgCost) * qty
  const tax = account === 'tokutei' && gain > 0 ? gain * TAX_RATE : 0
  let cash = state.cash + proceeds - tax
  let marginDebt = state.marginDebt
  if (marginDebt > 0) {
    const repay = Math.min(marginDebt, cash)
    cash -= repay
    marginDebt -= repay
  }

  const holdings = state.holdings
    .map((item) =>
      item.ticker === ticker && item.account === account ? { ...item, shares: item.shares - qty } : item,
    )
    .filter((item) => item.shares > 0)

  const stock = getStock(ticker)
  const taxNote = tax > 0 ? `（譲渡益課税 ${roundYen(tax).toLocaleString('ja-JP')}円）` : ''
  const next = {
    ...state,
    cash: roundYen(cash),
    marginDebt: roundYen(marginDebt),
    holdings,
  }
  return {
    state: snapshotAssets(pushLog(next, `${stock.shortName}を${qty}株売却。${taxNote}`)),
  }
}

export function maxBuyShares(state: GameState, ticker: string, account: AccountType): number {
  const price = state.prices[ticker]
  let budget = buyingPower(state)
  if (account === 'nisa') budget = Math.min(budget, nisaRemaining(state))
  return Math.max(0, Math.floor(budget / price))
}

function payDividends(state: GameState, portion: number): { state: GameState; paid: number } {
  let paid = 0
  for (const holding of state.holdings) {
    const stock = getStock(holding.ticker)
    const gross = holdingValue(state, holding) * stock.dividendYield * portion
    const tax = holding.account === 'tokutei' ? gross * TAX_RATE : 0
    paid += gross - tax
  }
  paid = roundYen(paid)
  return {
    paid,
    state: { ...state, cash: state.cash + paid, lastDividend: paid },
  }
}

function applyPayday(state: GameState, bonus: boolean): GameState {
  const income = bonus ? state.bonus : state.salary
  let next = { ...state, cash: state.cash + income }
  const div = payDividends(next, bonus ? 0.5 : 0.25)
  next = div.state
  if (next.marginDebt > 0) {
    const interest = roundYen(next.marginDebt * (MARGIN_INTEREST / (bonus ? 2 : 4)))
    next = { ...next, cash: next.cash - interest }
    next = pushLog(next, `信用金利として${interest.toLocaleString('ja-JP')}円を支払いました。`)
  }
  if (!bonus) {
    next = { ...next, nisaUsedYear: 0 }
  }
  const title = bonus ? 'ボーナス支給日' : '給料日'
  const body = bonus
    ? `ボーナス${income.toLocaleString('ja-JP')}円と、保有株の配当（税引後）${div.paid.toLocaleString('ja-JP')}円が入りました。`
    : `給与${income.toLocaleString('ja-JP')}円と、四半期配当（税引後）${div.paid.toLocaleString('ja-JP')}円が入りました。NISAの年間枠もリセットされています。`
  next = pushLog(next, `${title}：手取りと配当を受け取りました。`)
  return snapshotAssets({
    ...next,
    pending: { kind: bonus ? 'bonus' : 'payday', title, body },
  })
}

function applyNews(state: GameState): GameState {
  const news = pick(NEWS_EVENTS)
  const next = tickMarket(state, news.shocks, news.market)
  return snapshotAssets(
    pushLog(
      {
        ...next,
        pending: {
          kind: 'news',
          title: news.title,
          body: news.body,
          flavor: news.flavor,
        },
      },
      `マーケットニュース：${news.title}`,
    ),
  )
}

function applyLife(state: GameState): GameState {
  const event = pick(LIFE_EVENTS)
  return {
    ...state,
    pending: {
      kind: 'life',
      title: event.title,
      body: event.body,
      flavor: event.flavor,
      choices: event.choices,
      payload: { eventId: event.id },
    },
  }
}

function applyChance(state: GameState): GameState {
  const mode = getMode(state.mode)
  const pool = CHANCE_EVENTS.filter((event) => {
    if (event.id === 'margin-unlock' && state.marginEnabled) return false
    if (event.id === 'side-bonus' && !mode.sideIncome && !state.sideJob) return rand() > 0.35
    return true
  })
  const event = pick(pool)
  let next = { ...state }

  if (event.id === 'ipo') {
    const ipoStock = pick(STOCKS.filter((stock) => stock.volatility >= 4))
    const shares = 10
    const price = Math.round(state.prices[ipoStock.ticker] * 0.92)
    next = {
      ...next,
      holdings: upsertBuy(next.holdings, ipoStock.ticker, 'tokutei', shares, price),
      pending: {
        kind: 'chance',
        title: event.title,
        body: `${ipoStock.name}（${ipoStock.ticker}）を公開価格付近の${price.toLocaleString('ja-JP')}円で${shares}株受け取れました。特定口座での受け取りです。`,
        flavor: event.flavor,
      },
    }
  } else if (event.id === 'yutai-get') {
    const owned = next.holdings[0]
    const gift = owned ? 8000 + Math.round(rand() * 12000) : 3000
    next = {
      ...next,
      cash: next.cash + gift,
      pending: {
        kind: 'chance',
        title: event.title,
        body: owned
          ? `${getStock(owned.ticker).shortName}の優待と配当記念で、${gift.toLocaleString('ja-JP')}円相当の喜び（現金換算）が届きました。`
          : `まだ保有株が少ないので、見学前の優待カタログと${gift.toLocaleString('ja-JP')}円の図書カード相当が届きました。`,
        flavor: event.flavor,
      },
    }
  } else if (event.id === 'margin-unlock') {
    next = {
      ...next,
      marginEnabled: true,
      pending: { kind: 'chance', title: event.title, body: event.body, flavor: event.flavor },
    }
  } else if (event.id === 'side-bonus') {
    const bonus = 40_000 + Math.round(rand() * 90_000)
    next = {
      ...next,
      cash: next.cash + bonus,
      pending: {
        kind: 'chance',
        title: event.title,
        body: `${bonus.toLocaleString('ja-JP')}円の副収入が入りました。次の買付の種銭にできます。`,
        flavor: event.flavor,
      },
    }
  } else {
    next = {
      ...next,
      pending: { kind: 'chance', title: event.title, body: event.body, flavor: event.flavor },
    }
  }

  return snapshotAssets(pushLog(next, `チャンス：${event.title}`))
}

function applyQuiet(state: GameState): GameState {
  const next = tickMarket(state, undefined, (rand() - 0.5) * 0.01)
  return snapshotAssets({
    ...next,
    pending: {
      kind: 'quiet',
      title: 'ひと休みのマス',
      body: '大きな出来事はありません。市場はいつもどおり小さく動き、次の一手を考える時間ができました。',
      flavor: '何もしない日も、立派な戦略のうち。',
    },
  })
}

function checkMarginCall(state: GameState): GameState {
  if (state.marginDebt <= 0) return state
  const equity = totalAssets(state)
  const maintenance = stockValue(state) === 0 ? 1 : equity / stockValue(state)
  if (maintenance >= MAINTENANCE_MIN) return state

  let next = { ...state }
  const sorted = [...next.holdings].sort((a, b) => holdingValue(next, b) - holdingValue(next, a))
  for (const holding of sorted) {
    if (next.marginDebt <= 0) break
    const sold = sellShares(next, holding.ticker, holding.shares, holding.account)
    next = sold.state
  }
  return {
    ...next,
    pending: {
      kind: 'margin',
      title: '追証が発生しました',
      body: '保証金の維持率が下がり、保有株が自動で決済されました。レバレッジは便利ですが、下落局面では一気に苦しくなります。',
      flavor: '生き残ることが、次のチャンスへの参加権。',
    },
  }
}

export function resolveLanding(state: GameState): GameState {
  const tile = BOARD[state.position]
  let next = { ...state, age: ageForPosition(state.position) }
  next = tickMarket(next)

  if (tile.kind === 'goal') {
    next = snapshotAssets({
      ...next,
      finished: true,
      pending: null,
      position: GOAL_INDEX,
    })
    return pushLog(next, 'FIREゴールに到着しました。')
  }
  if (tile.kind === 'payday') next = applyPayday(next, false)
  else if (tile.kind === 'bonus') next = applyPayday(next, true)
  else if (tile.kind === 'news') next = applyNews(next)
  else if (tile.kind === 'life') next = applyLife(next)
  else if (tile.kind === 'chance') next = applyChance(next)
  else next = applyQuiet(next)

  return checkMarginCall(snapshotAssets(next))
}

export function applyChoice(state: GameState, choiceId: string): GameState {
  const pending = state.pending
  if (!pending || pending.kind !== 'life') return { ...state, pending: null }
  const eventId = String(pending.payload?.eventId ?? '')
  let next = { ...state, pending: null as PendingEvent | null }
  let note = ''

  if (eventId === 'cert') {
    if (choiceId === 'take') {
      next = { ...next, cash: next.cash - 180_000 }
      if (rand() > 0.28) {
        next = { ...next, certified: true, salary: next.salary + 18_000, bonus: next.bonus + 40_000 }
        note = '資格に合格し、給料とボーナスが上がりました。'
      } else {
        note = '今回は不合格。受験料は勉強代として割り切りましょう。'
      }
    } else note = '資格は見送り、現金を残しました。'
  } else if (eventId === 'jobchange') {
    if (choiceId === 'jump') {
      const delta = Math.round((rand() - 0.35) * 80_000)
      next = { ...next, salary: Math.max(180_000, next.salary + delta), cash: next.cash - 50_000 }
      note =
        delta >= 0
          ? `転職成功。四半期の給与が${delta.toLocaleString('ja-JP')}円増えました。`
          : `環境変化で給与が${Math.abs(delta).toLocaleString('ja-JP')}円減りました。立て直しの時期です。`
    } else note = '今の職場に残り、安定を選びました。'
  } else if (eventId === 'side') {
    if (choiceId === 'start') {
      const income = 30_000 + Math.round(rand() * 70_000)
      next = { ...next, sideJob: true, cash: next.cash + income }
      note = `副業を開始し、初回報酬${income.toLocaleString('ja-JP')}円を得ました。`
    } else note = '副業は始めず、本業と投資のリズムを守りました。'
  } else if (eventId === 'marriage') {
    if (choiceId === 'marry') {
      next = {
        ...next,
        married: true,
        cash: next.cash - 350_000,
        salary: next.salary + 90_000,
      }
      note = '結婚しました。準備費用はかかりましたが、世帯の入金力が増えています。'
    } else note = '結婚は先延ばしにし、今は資産形成を優先しました。'
  } else if (eventId === 'home') {
    if (choiceId === 'buy') {
      const down = Math.min(next.cash, 1_200_000)
      next = { ...next, homeowner: true, cash: next.cash - down, salary: next.salary + 8_000 }
      note = `頭金${down.toLocaleString('ja-JP')}円でマイホームを購入。住居の安心感を得ました。`
    } else note = '賃貸を続け、手元資金を市場に残しました。'
  } else if (eventId === 'education') {
    const cost = choiceId === 'pay' ? 450_000 : 200_000
    next = { ...next, cash: next.cash - cost }
    note = `教育費として${cost.toLocaleString('ja-JP')}円を支出しました。`
  } else if (eventId === 'expense') {
    const bill = 160_000
    if (choiceId === 'sell' && next.cash < bill && next.holdings[0]) {
      const holding = next.holdings[0]
      const need = Math.ceil((bill - next.cash) / next.prices[holding.ticker])
      next = sellShares(next, holding.ticker, Math.max(1, need), holding.account).state
    }
    next = { ...next, cash: next.cash - bill }
    note = '臨時出費16万円を支払いました。'
  } else if (eventId === 'nisa') {
    if (choiceId === 'learn') {
      next = { ...next, cash: next.cash + 12_000 }
      note = `学びの記念に少額の配当相当12,000円。残りNISA枠は${nisaRemaining(next).toLocaleString('ja-JP')}円です。`
    } else note = '制度の話は頭の片隅に置き、今回は静観しました。'
  }

  if (next.cash < 0) {
    next = { ...next, cash: 0 }
    note += ' 現金が底をついたので、次は守りを固めましょう。'
  }

  return snapshotAssets(pushLog(checkMarginCall(next), note))
}

export function closePending(state: GameState): GameState {
  if (state.pending?.kind === 'life') return state
  return { ...state, pending: null }
}

export function rollDice(): number {
  return 1 + Math.floor(rand() * 6)
}

export function advancePosition(state: GameState, steps: number): GameState {
  const position = Math.min(GOAL_INDEX, state.position + steps)
  return {
    ...state,
    position,
    turn: state.turn + 1,
    lastRoll: steps,
    pending: null,
  }
}

export interface GoalReport {
  total: number
  dividendAnnual: number
  rank: 'S' | 'A' | 'B' | 'C'
  typeName: string
  typeDetail: string
  bestTicker: string | null
  bestName: string
  fire: boolean
  shareText: string
}

export function buildGoalReport(state: GameState): GoalReport {
  const total = totalAssets(state)
  const dividendAnnual = annualDividend(state)
  const fire = total >= 50_000_000 || dividendAnnual >= 1_800_000
  let rank: GoalReport['rank'] = 'C'
  if (total >= 60_000_000 || (fire && dividendAnnual >= 2_000_000)) rank = 'S'
  else if (total >= 35_000_000 || dividendAnnual >= 1_200_000) rank = 'A'
  else if (total >= 12_000_000 || dividendAnnual >= 400_000) rank = 'B'

  const nisaRatio =
    state.holdings.length === 0
      ? 0
      : state.holdings.filter((item) => item.account === 'nisa').reduce((s, h) => s + holdingValue(state, h), 0) /
        Math.max(1, stockValue(state))
  const highVol = state.holdings.filter((item) => getStock(item.ticker).volatility >= 4).length
  const divFocus = dividendAnnual > 1_200_000

  let typeName = 'バランス投資家'
  let typeDetail = '守りと攻めを行き来しながら、自分のペースで資産を育てるタイプです。'
  if (state.mode === 'highrisk' || highVol >= 3) {
    typeName = 'テーマハンター'
    typeDetail = '値動きの大きい物語に乗るのが得意。次は暴落時のルールを先に決めておくとさらに強くなります。'
  } else if (divFocus || nisaRatio > 0.6) {
    typeName = '配当コツコツ派'
    typeDetail = '非課税枠とインカムを丁寧に積み上げるタイプ。時間を味方につける王道です。'
  } else if (state.holdings.some((item) => item.ticker === '255U') && state.holdings.length <= 4) {
    typeName = 'インデックスの達人'
    typeDetail = '広く分散して長く持つ設計がはまっています。余計な売買を減らすほど本領発揮です。'
  } else if (state.sideJob || state.mode === 'sidejob') {
    typeName = '入金力アップ型'
    typeDetail = '本業以外のキャッシュを投資に回せるのが強み。稼ぐ力と運用を両輪で回せています。'
  }

  const bestTicker = state.bestHitTicker
  const bestName = bestTicker ? getStock(bestTicker).name : 'なし'
  const shareText = [
    `【カブライフ結果】`,
    `モード：${getMode(state.mode).name}`,
    `最終資産：${Math.round(total).toLocaleString('ja-JP')}円`,
    `配当年収：${Math.round(dividendAnnual).toLocaleString('ja-JP')}円`,
    `投資家ランク：${rank}`,
    `タイプ：${typeName}`,
    fire ? 'FIRE達成！' : '次の人生でFIREを狙う',
    `#カブライフ #株人生ゲーム`,
  ].join('\n')

  return { total, dividendAnnual, rank, typeName, typeDetail, bestTicker, bestName, fire, shareText }
}
