const palettes = [
  'from-blue-500/30 to-blue-700/20 text-blue-200',
  'from-amber-500/30 to-amber-700/20 text-amber-200',
  'from-violet-500/30 to-violet-700/20 text-violet-200',
  'from-emerald-500/30 to-emerald-700/20 text-emerald-200',
  'from-sky-500/30 to-sky-700/20 text-sky-200',
  'from-rose-500/30 to-rose-700/20 text-rose-200',
]

function tone(name: string) {
  let n = 0
  for (const c of name) n += c.charCodeAt(0)
  return palettes[n % palettes.length]
}

export function Avatar({ name, initials, size = 'md' }: { name: string; initials: string; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'size-8 text-[11px]' : size === 'lg' ? 'size-12 text-sm' : 'size-9 text-xs'
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold ${dim} ${tone(name)}`}
      title={name}
    >
      {initials}
    </div>
  )
}
