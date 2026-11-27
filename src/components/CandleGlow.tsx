// A warm candle-glow image made in CSS. Shown until photos are added, and later as the
// fallback when Google's daily photo limit is reached.
export default function CandleGlow({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-night ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 65%, rgba(244,184,96,0.55) 0%, rgba(244,184,96,0.15) 25%, rgba(26,20,16,0) 55%)',
      }}
    />
  )
}
