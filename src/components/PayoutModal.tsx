import type { PayoutNotice } from '../types'

interface PayoutModalProps {
  notice: PayoutNotice
  onClose: () => void
}

export function PayoutModal({ notice, onClose }: PayoutModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b2a4a]/55 p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#fffaf1] p-5 shadow-2xl">
        <p className="text-xs font-bold tracking-widest text-[#c44536]">BONUS</p>
        <h2 className="mt-1 text-2xl font-black text-[#1b2a4a]">{notice.title}</h2>
        <p className="mt-3 rounded-2xl bg-[#1b2a4a] px-4 py-3 text-lg font-black text-[#f4c15d]">{notice.highlight}</p>
        <p className="mt-3 leading-relaxed text-slate-700">{notice.body}</p>
        <button type="button" onClick={onClose} className="mt-5 w-full rounded-full bg-[#c44536] py-3 font-bold text-white">
          受け取る
        </button>
      </div>
    </div>
  )
}
