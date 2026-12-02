const palettes = [
  'from-blue/30 to-blue-soft/40 text-blue',
  'from-amber/25 to-[#7a4a10]/40 text-amber',
  'from-[#5b4db0]/40 to-[#2a2458]/40 text-[#c9c2ff]',
  'from-good/25 to-[#0d4a32]/40 text-good',
]

function tone(name: string) {
  let n = 0
  for (const c of name) n += c.charCodeAt(0)
  return palettes[n % palettes.length]
}

export function Avatar({
  name,
  initials,
  size = 'md',
}: {
  name: string
  initials: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const dim = size === 'sm' ? 'size-8 text-[11px]' : size === 'lg' ? 'size-12 text-sm' : 'size-9 text-xs'
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-mono font-semibold ${dim} ${tone(name)}`}
      title={name}
    >
      {initials}
    </div>
  )
}
