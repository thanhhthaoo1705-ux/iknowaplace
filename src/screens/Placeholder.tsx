import type { ReactNode } from 'react'

type PlaceholderProps = {
  title: string
  note: string
  children?: ReactNode
}

// Temporary layout for screens that haven't been built yet.
export default function Placeholder({ title, note, children }: PlaceholderProps) {
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="opacity-80">{note}</p>
      {children && <nav className="flex flex-wrap gap-3">{children}</nav>}
    </section>
  )
}

export const linkClass =
  'rounded-full border border-ember px-4 py-2 text-ember hover:bg-ember hover:text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'
