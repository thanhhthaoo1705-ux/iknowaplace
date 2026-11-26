import { Link } from 'react-router'
import { OCCASIONS, OCCASION_LABELS } from '../data/vocabulary'
import Placeholder, { linkClass } from './Placeholder'

export default function Occasion() {
  return (
    <Placeholder title="What's the occasion?" note="Placeholder: tapping an option will remember it and move on.">
      {OCCASIONS.map((occasion) => (
        <Link key={occasion} to="/where" className={linkClass}>
          {OCCASION_LABELS[occasion]}
        </Link>
      ))}
    </Placeholder>
  )
}
