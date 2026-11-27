import { Link } from 'react-router'
import { primaryButton } from '../components/styles'

export default function NotFound() {
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-semibold">We couldn't find that page</h1>
      <p className="opacity-80">The link may be old, or the place may no longer be on the list.</p>
      <Link to="/occasion" className={primaryButton}>
        Find a place
      </Link>
    </section>
  )
}
