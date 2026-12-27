export function yen(value: number, digits = 0): string {
  const rounded = digits === 0 ? Math.round(value) : value
  return `${rounded.toLocaleString('ja-JP', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  })}円`
}

export function manYen(value: number): string {
  const man = value / 10_000
  if (Math.abs(man) >= 100) return `${Math.round(man).toLocaleString('ja-JP')}万円`
  return `${man.toLocaleString('ja-JP', { maximumFractionDigits: 1 })}万円`
}

export function pct(value: number, digits = 1): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${(value * 100).toFixed(digits)}%`
}

export function signedYen(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${yen(value)}`
}

export function sharesLabel(shares: number): string {
  return `${shares.toLocaleString('ja-JP')}株`
}
