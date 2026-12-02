import type { Meeting } from '../../types'
import { bogotaHourFloat, formatTime, isoHourFloat } from '../../utils/time'
import { useNow } from '../../hooks/useNow'

const START = 7
const END = 19
const span = END - START

function pos(hour: number) {
  return `${((Math.min(END, Math.max(START, hour)) - START) / span) * 100}%`
}

export function DayTimeline({ meetings }: { meetings: Meeting[] }) {
  const now = useNow(1000)
  const nowH = bogotaHourFloat(new Date(now))

  return (
    <div className="px-5 py-5">
      <div className="relative h-14">
        <div className="absolute top-7 right-0 left-0 h-px bg-line" />
        {Array.from({ length: span + 1 }).map((_, i) => {
          const hour = START + i
          const major = hour % 2 === 1
          return (
            <div key={hour} className="absolute top-0" style={{ left: pos(hour) }}>
              {major && <span className="font-mono text-[9px] text-mute">{String(hour).padStart(2, '0')}:00</span>}
              <span className={`block w-px bg-line ${major ? 'mt-5 h-2' : 'mt-7 h-1.5 opacity-50'}`} />
            </div>
          )
        })}
        {meetings.map((m) => {
          const a = isoHourFloat(m.startsAt)
          const b = isoHourFloat(m.endsAt)
          const left = ((Math.max(a, START) - START) / span) * 100
          const width = ((Math.min(b, END) - Math.max(a, START)) / span) * 100
          const tone =
            m.status === 'en_curso' ? 'bg-blue' : m.status === 'finalizada' ? 'bg-white/20' : 'bg-amber'
          return (
            <div
              key={m.id}
              title={`${m.title} · ${formatTime(m.startsAt)}`}
              className={`absolute top-8 h-2 rounded-[1px] ${tone}`}
              style={{ left: `${left}%`, width: `${Math.max(width, 1.2)}%` }}
            />
          )
        })}
        {nowH >= START && nowH <= END && (
          <div className="absolute top-5 z-10 -translate-x-1/2" style={{ left: pos(nowH) }}>
            <span className="block h-6 w-px bg-amber" />
            <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-amber shadow-[0_0_8px_#ffb020]" />
          </div>
        )}
      </div>
    </div>
  )
}
