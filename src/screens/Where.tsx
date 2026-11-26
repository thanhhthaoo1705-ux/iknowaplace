import { Link } from 'react-router'
import Placeholder, { linkClass } from './Placeholder'

export default function Where() {
  return (
    <Placeholder title="Where?" note="Placeholder: neighbourhoods grouped by zone, with counts.">
      <Link to="/results" className={linkClass}>
        Anywhere in London
      </Link>
    </Placeholder>
  )
}
