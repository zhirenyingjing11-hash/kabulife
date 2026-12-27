import type { AssetPoint } from '../types'
import { manYen } from '../game/format'

interface AssetChartProps {
  points: AssetPoint[]
  height?: number
}

export function AssetChart({ points, height = 140 }: AssetChartProps) {
  const width = 320
  if (points.length === 0) {
    return <p className="text-sm text-slate-500">まだ資産の記録がありません。</p>
  }
  const series = points.length === 1 ? [points[0], points[0]] : points
  const values = series.map((point) => point.total)
  const min = Math.min(...values, 0)
  const max = Math.max(...values, 1)
  const span = Math.max(1, max - min)
  const coords = series.map((point, index) => {
    const x = (index / (series.length - 1)) * (width - 16) + 8
    const y = height - 18 - ((point.total - min) / span) * (height - 32)
    return { x, y, point }
  })
  const line = coords.map((item) => `${item.x},${item.y}`).join(' ')
  const area = `8,${height - 16} ${line} ${coords[coords.length - 1]?.x ?? 8},${height - 16}`

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="資産推移">
        <polygon points={area} fill="rgba(47,143,98,0.16)" />
        <polyline points={line} fill="none" stroke="#2f8f62" strokeWidth="2.5" />
        {coords.map((item, index) => (
          <circle key={`${item.point.turn}-${index}`} cx={item.x} cy={item.y} r="2.4" fill="#1b2a4a" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-slate-500">
        <span>開始 {manYen(points[0]?.total ?? 0)}</span>
        <span>現在 {manYen(points[points.length - 1]?.total ?? 0)}</span>
      </div>
    </div>
  )
}
