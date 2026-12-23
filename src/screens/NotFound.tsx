// Any address the site doesn't have: a short note in the journey's look and a way back in.
import { Link } from 'react-router'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral'

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-navy px-6 text-center font-[family-name:var(--font-hanken)] text-cream"
    >
      <h1 className="font-[family-name:var(--font-bodoni)] text-[clamp(36px,4vw,60px)] leading-none font-normal">
        We couldn’t find that page
      </h1>
      <p className="max-w-md text-[15px] text-mist">The link may be old, or the place may no longer be on the list.</p>
      <Link
        to="/occasion"
        className={`inline-flex min-h-12 items-center rounded-full bg-cream px-10 text-sm font-bold tracking-[0.14em] text-navy uppercase transition-colors duration-200 hover:text-coral ${focus}`}
      >
        Find a candlelit place
      </Link>
    </main>
  )
}
