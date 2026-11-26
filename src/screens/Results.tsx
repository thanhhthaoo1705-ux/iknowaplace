import { Link } from 'react-router'
import Placeholder, { linkClass } from './Placeholder'

export default function Results() {
  return (
    <Placeholder title="Results" note="Placeholder: filter bar and place cards.">
      <Link to="/place/example" className={linkClass}>
        Open an example place
      </Link>
    </Placeholder>
  )
}
