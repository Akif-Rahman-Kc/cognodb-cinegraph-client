import MovieCard from './MovieCard.jsx';
import EmptyState from './EmptyState.jsx';
import { MovieGridSkeleton } from './Skeleton.jsx';

export default function MovieGrid({
  movies = [],
  emptyTitle,
  emptyDescription,
  emptyAction,
  loading = false,
  skeletonCount = 10,
}) {
  if (loading) {
    return <MovieGridSkeleton count={skeletonCount} />;
  }

  if (!movies?.length) {
    return (
      <EmptyState
        title={emptyTitle || 'No movies found'}
        description={emptyDescription || 'Try another filter or search.'}
        action={emptyAction}
      />
    );
  }

  return (
    <ul className="grid list-none grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
      {movies.map((movie) => {
        const id = movie.id || movie.movieId;
        return (
          <li key={id}>
            <MovieCard
              movie={{
                ...movie,
                id,
              }}
            />
          </li>
        );
      })}
    </ul>
  );
}
