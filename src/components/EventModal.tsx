import type { PendingEvent } from '../types'

interface EventModalProps {
  event: PendingEvent
  onChoice: (id: string) => void
  onClose: () => void
}

export function EventModal({ event, onChoice, onClose }: EventModalProps) {
  const isLife = event.kind === 'life'
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#1b2a4a]/55 p-4 sm:items-center">
      <div className="animate-fade-up w-full max-w-lg rounded-3xl bg-[#fffaf1] p-5 shadow-2xl ring-1 ring-[#e2d3b4]">
        <p className="text-xs font-bold tracking-widest text-[#c44536]">
          {event.kind === 'news'
            ? 'MARKET NEWS'
            : event.kind === 'life'
              ? 'LIFE EVENT'
              : event.kind === 'chance'
                ? 'CHANCE'
                : event.kind === 'margin'
                  ? 'MARGIN CALL'
                  : 'EVENT'}
        </p>
        <h2 className="mt-1 text-2xl font-black text-[#1b2a4a]">{event.title}</h2>
        <p className="mt-3 leading-relaxed text-slate-700">{event.body}</p>
        {event.flavor ? <p className="mt-3 text-sm italic text-slate-500">{event.flavor}</p> : null}
        {isLife && event.choices ? (
          <div className="mt-4 space-y-2">
            {event.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => onChoice(choice.id)}
                className="w-full rounded-2xl bg-[#1b2a4a] px-4 py-3 text-left text-white"
              >
                <span className="block font-bold">{choice.label}</span>
                <span className="block text-xs text-white/70">{choice.hint}</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-full bg-[#c44536] py-3 font-bold text-white"
          >
            次へ進む
          </button>
        )}
      </div>
    </div>
  )
}
