export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-gradient-to-br from-[#1c2744] to-[#141826] shadow-[0_0_24px_rgba(59,130,246,0.18)]"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span className="font-semibold tracking-tight text-blue-400" style={{ fontSize: size * 0.46 }}>
        J
      </span>
      <span className="absolute right-1 bottom-1 size-1.5 rounded-full bg-amber-400" />
    </div>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark />
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="text-[15px] font-semibold tracking-tight text-ink">Jarvis</div>
          <div className="text-[11px] text-mute">Orión Partners</div>
        </div>
      )}
    </div>
  )
}
