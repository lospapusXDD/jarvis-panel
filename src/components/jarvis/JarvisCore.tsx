export type JarvisMood = 'idle' | 'thinking' | 'speaking' | 'alert'

const sizes = {
  sm: 36,
  md: 56,
  lg: 128,
  xl: 196,
} as const

export function JarvisCore({
  mood = 'idle',
  size = 'md',
  className = '',
}: {
  mood?: JarvisMood
  size?: keyof typeof sizes
  className?: string
}) {
  const px = sizes[size]
  const thinking = mood === 'thinking'
  const speaking = mood === 'speaking'
  const alert = mood === 'alert'
  const coreColor = alert ? '#ffb020' : thinking ? '#7eb3ff' : '#3d8bff'
  const nucleus = alert || thinking ? '#ffb020' : '#f1eee6'

  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ width: px, height: px }}
      aria-hidden
      data-mood={mood}
    >
      {(speaking || thinking) && (
        <span
          className="ripple absolute inset-[-8%] rounded-full"
          style={{ border: `1px solid ${thinking ? '#3d8bff' : '#ffb020'}` }}
        />
      )}
      <svg viewBox="0 0 100 100" className={`absolute inset-0 ${thinking ? 'ring-spin-fast' : 'ring-spin'}`}>
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(61,139,255,0.22)" strokeWidth="1" />
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2
          const inner = i % 4 === 0 ? 40 : 43
          return (
            <line
              key={i}
              x1={50 + Math.cos(a) * inner}
              y1={50 + Math.sin(a) * inner}
              x2={50 + Math.cos(a) * 46.5}
              y2={50 + Math.sin(a) * 46.5}
              stroke={i % 4 === 0 ? '#ffb020' : 'rgba(241,238,230,0.35)'}
              strokeWidth={i % 4 === 0 ? 1.4 : 0.8}
            />
          )
        })}
      </svg>
      <svg viewBox="0 0 100 100" className="ring-spin-rev absolute inset-0">
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke="rgba(61,139,255,0.5)"
          strokeWidth="0.8"
          strokeDasharray="4 7"
        />
      </svg>
      <div
        className={`absolute inset-[22%] rounded-full ${thinking ? 'core-pulse-fast' : 'core-pulse'}`}
        style={{
          background: `radial-gradient(circle at 38% 32%, ${nucleus} 0%, ${coreColor} 28%, #142033 72%, #0f1117 100%)`,
          boxShadow: `0 0 ${px * 0.35}px ${coreColor}66, inset 0 0 12px ${coreColor}44`,
        }}
      >
        <span
          className="absolute top-[28%] left-[30%] size-[18%] rounded-full bg-white/50 blur-[2px]"
          style={{ opacity: 0.7 }}
        />
      </div>
    </div>
  )
}
