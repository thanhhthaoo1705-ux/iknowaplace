import { Link } from 'react-router'
import { primaryButton } from '../components/styles'

// The cinematic scroll animation replaces this in a later step; the button stays.
export default function Entry() {
  return (
    <section className="flex min-h-[60dvh] flex-col justify-center gap-6">
      <h1 className="text-5xl font-semibold">I know a place.</h1>
      <p className="max-w-prose text-lg opacity-80">
        Candlelit, romantic and intimate restaurants and bars in London, for the evenings that should feel a
        little special.
      </p>
      <div>
        <Link to="/occasion" className={primaryButton}>
          Find a place
        </Link>
      </div>
    </section>
  )
}
