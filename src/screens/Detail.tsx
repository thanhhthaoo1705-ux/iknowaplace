import { Link, useParams } from 'react-router'
import Placeholder, { linkClass } from './Placeholder'

export default function Detail() {
  const { id } = useParams()
  return (
    <Placeholder title="Place detail" note={`Placeholder for place "${id}": photos, live hours, why it's on the list.`}>
      <Link to="/results" className={linkClass}>
        Back to results
      </Link>
    </Placeholder>
  )
}
