import { useEffect, useMemo, useState } from 'react'
import { useMotionPrefs } from '../../lib/motion'

function walk(seed: string, n: number, startAt = 0): number[] {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  h = (h + startAt * 9973) >>> 0
  const out: number[] = []
  let v = 38 + (h % 28)
  for (let i = 0; i < n; i += 1) {
    h = (h * 1664525 + 1013904223) >>> 0
    v = Math.max(10, Math.min(90, v + ((h % 15) - 7)))
    out.push(v)
  }
  return out
}

export function Sparkline({
  seed,
  live = true,
  className = '',
}: {
  seed: string
  live?: boolean
  className?: string
}) {
  const { reduced } = useMotionPrefs()
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!live || reduced) return
    const id = window.setInterval(() => setTick((t) => t + 1), 900)
    return () => window.clearInterval(id)
  }, [live, reduced])

  const points = useMemo(() => walk(seed, 28, tick), [seed, tick])
  const w = 120
  const h = 36
  const d = points
    .map((y, i) => {
      const x = (i / (points.length - 1)) * w
      const py = h - (y / 100) * h
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${py.toFixed(1)}`
    })
    .join(' ')
  const last = points[points.length - 1] ?? 0

  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-full overflow-visible" preserveAspectRatio="none">
        <path d={d} fill="none" stroke="#3d8bff" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={w} cy={h - (last / 100) * h} r="2" fill="#ffb020" />
      </svg>
      <span className="font-mono text-[10px] leading-none text-mute tabular-nums">{Math.round(last)}%</span>
    </div>
  )
}
