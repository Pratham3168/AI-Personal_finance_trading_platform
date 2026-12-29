// import { ShieldCheck } from 'lucide-react'
// import { APP_NAME } from '../config'

// export default function Logo() {
//   return (
//     <div className="flex items-center gap-2.5">
//       <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-accent to-accent-2 text-accent-fg shadow-[0_6px_16px_-6px_var(--accent)]">
//         <ShieldCheck className="h-5 w-5" aria-hidden />
//       </div>
//       <span className="text-lg font-semibold tracking-tight text-fg">{APP_NAME}</span>
//     </div>
//   )
// }







// ========== vittara logo ==========
// import { APP_NAME } from '../config'

// // V for vitta (wealth), bars for growth, dot for the goal
// export function LogoMark({ className = 'h-6 w-6' }) {
//   return (
//     <svg viewBox="6 4 56 54" fill="currentColor" className={className} aria-hidden>
//       <path d="M8 28h10l11 15 22-25 4 4-26 33z" />
//       <path d="M21 30l5-3v9zM29 25l5-3v12l-5 5.5zM37 19l5-3v9l-5 5.5z" />
//       <circle cx="56" cy="11" r="4.5" />
//     </svg>
//   )
// }

// export default function Logo() {
//   return (
//     <div className="flex items-center gap-2.5">
//       <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF7A]/30 bg-[#0B1A2B] text-[#D4AF7A]">
//         <LogoMark />
//       </div>
//       <span className="text-base font-semibold uppercase tracking-[0.24em] text-fg">{APP_NAME}</span>
//     </div>
//   )
// }




// ========= vittara v2 ===========
import { APP_NAME } from '../config'
import { cn } from '../utils/cn'

const GOLD = 'text-[#A67C3D] [.dark_&]:text-[#D4AF7A]'

// V for vitta (wealth), bars for growth, dot for the goal
export function LogoMark({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="6 4 56 54" fill="currentColor" className={className} aria-hidden>
      <path d="M8 28h10l11 15 22-25 4 4-26 33z" />
      <path d="M21 30l5-3v9zM29 25l5-3v12l-5 5.5zM37 19l5-3v9l-5 5.5z" />
      <circle cx="56" cy="11" r="4.5" />
    </svg>
  )
}

// Drawn letters (A without a crossbar), so it matches the brand sheet on every device
function Wordmark({ className }) {
  return (
    <svg viewBox="-2 -1 132 22" fill="none" stroke="currentColor" strokeWidth="2.3" strokeMiterlimit="8" className={cn('text-fg', className)} role="img" aria-label={APP_NAME}>
      <path d="M0 1l7 17 7-17M23 1v18M32 2h12M38 2v17M52 2h12M58 2v17M72 19l7-17 7 17M95 19V2h6a4.75 4.75 0 010 9.500h-6M101 11.500l6 7.500M114 19l7-17 7 17" />
    </svg>
  )
}

export default function Logo({ size = 'md' }) {
  // Large lockup for the sign-in panel
  if (size === 'lg') {
    return (
      <div className="flex items-center gap-5">
        <LogoMark className={cn('h-16 w-16 shrink-0 text-[#0B1A2B] [.dark_&]:text-[#D4AF7A]')} />
        <span aria-hidden className="h-14 w-px bg-[#D4AF7A]/70" />
        <div>
          <Wordmark className="h-6" />
          <p className="mt-2.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted">
            <span lang="sa" className={cn('text-sm font-semibold', GOLD)}>वित्त</span>
            <span aria-hidden className="h-px w-4 bg-[#D4AF7A]" />
            Wealth, made intelligent
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1A2B] text-[#D4AF7A] ring-1 ring-[#D4AF7A]/30">
        <LogoMark />
      </span>
      <Wordmark className="h-3.5" />
    </div>
  )
}
