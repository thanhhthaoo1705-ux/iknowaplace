import { Link } from 'react-router'
import Placeholder, { linkClass } from './Placeholder'

export default function Entry() {
  return (
    <Placeholder title="I know a place." note="Candlelit, romantic and intimate places in London. The scroll animation goes here later.">
      <Link to="/occasion" className={linkClass}>
        Find a place
      </Link>
    </Placeholder>
  )
}
