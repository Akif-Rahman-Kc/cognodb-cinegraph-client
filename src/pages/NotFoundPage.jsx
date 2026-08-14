import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFoundPage() {
  return (
    <div className="page-container py-4">
      <EmptyState
        title="Page not found"
        description="That route is not part of CineGraph."
        action={
          <>
            <Link to="/" className="btn-primary">
              Home
            </Link>
            <Link to="/movies" className="btn-ghost">
              Movies
            </Link>
          </>
        }
      />
    </div>
  );
}
