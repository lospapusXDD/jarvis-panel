import { JarvisCore } from '../jarvis/JarvisCore'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <JarvisCore size="sm" mood="idle" />
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="font-display text-[15px] font-semibold tracking-[0.08em] text-ink">JARVIS</div>
          <div className="label-kicker mt-0.5">Orión Partners</div>
        </div>
      )}
    </div>
  )
}
