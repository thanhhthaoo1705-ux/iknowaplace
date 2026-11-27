import type { PlaceSource } from '../data/types'

// "Insider pick" (chosen by hand) or "AI-recommended" (found and tagged with AI help).
export default function SourceLabel({ source }: { source: PlaceSource }) {
  const insider = source === 'insider'
  return (
    <span
      className={`inline-block self-start rounded-full px-2 py-0.5 text-xs font-medium ${
        insider ? 'bg-ember/20 text-ember' : 'bg-parchment/10 text-parchment/80'
      }`}
    >
      {insider ? 'Insider pick' : 'AI-recommended'}
    </span>
  )
}
