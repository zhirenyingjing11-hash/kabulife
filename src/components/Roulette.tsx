interface RouletteProps {
  spinning: boolean
  value: number | null
  disabled: boolean
  onRoll: () => void
}

const SLICES = [1, 2, 3, 4, 5, 6]
const COLORS = ['#c44536', '#d4a017', '#2f8f62', '#3d6cb3', '#8b5cf6', '#e07a3d']

export function Roulette({ spinning, value, disabled, onRoll }: RouletteProps) {
  const rotation = spinning ? 1080 : ((value ?? 1) - 1) * 60
  return (
    <div className="flex items-center gap-4 rounded-3xl bg-[#1b2a4a] p-4 text-white shadow-xl">
      <div className="relative h-24 w-24 shrink-0">
        <div
          className="absolute inset-0 rounded-full border-4 border-[#f4c15d] shadow-inner"
          style={{
            background: `conic-gradient(${SLICES.map((_, index) => `${COLORS[index]} ${index * 60}deg ${(index + 1) * 60}deg`).join(',')})`,
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? 'transform 0.9s cubic-bezier(0.12, 0.7, 0.2, 1)' : 'transform 0.4s ease',
          }}
        />
        <div className="absolute inset-[28%] flex items-center justify-center rounded-full bg-[#fffaf1] text-2xl font-black text-[#1b2a4a]">
          {spinning ? '…' : (value ?? '？')}
        </div>
        <div className="absolute -top-1 left-1/2 h-0 w-0 -translate-x-1/2 border-x-8 border-t-[12px] border-x-transparent border-t-[#f4c15d]" />
        {SLICES.map((slice, index) => {
          const angle = ((index + 0.5) * 60 + rotation - 90) * (Math.PI / 180)
          const radius = 38
          return (
            <span
              key={slice}
              className="pointer-events-none absolute text-[10px] font-black text-white"
              style={{
                left: `calc(50% + ${Math.cos(angle) * radius}px)`,
                top: `calc(50% + ${Math.sin(angle) * radius}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {slice}
            </span>
          )
        })}
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold tracking-widest text-[#f4c15d]">ROULETTE</p>
        <p className="font-bold">1〜6のルーレットで人生を進めます</p>
        <button
          type="button"
          onClick={onRoll}
          disabled={disabled || spinning}
          className="mt-2 rounded-full bg-[#c44536] px-5 py-2 font-black disabled:opacity-40"
        >
          {spinning ? '回転中…' : 'ルーレットを回す'}
        </button>
      </div>
    </div>
  )
}
