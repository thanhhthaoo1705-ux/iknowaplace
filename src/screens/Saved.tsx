import { Link } from 'react-router'
import Placeholder, { linkClass } from './Placeholder'

export default function Saved() {
  return (
    <Placeholder title="Saved" note="Nothing saved yet. Places you ♡ will appear here.">
      <Link to="/occasion" className={linkClass}>
        Find a place
      </Link>
    </Placeholder>
  )
}
