import { Link, useSearchParams } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import { getMovies, getMoviesByGenre } from '../services/api.js';
import MovieGrid from '../components/MovieGrid.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import SearchBar from '../components/SearchBar.jsx';
import SectionHeader from '../components/SectionHeader.jsx';

export default function MoviesPage() {
  const [params] = useSearchParams();
  const genreId = (params.get('genre') || '').trim();

  const { data, error, loading, reload } = useAsync(() => {
    if (genreId) {
      return getMoviesByGenre(genreId, { limit: 40 });
    }
    return getMovies({ limit: 40 });
  }, [genreId]);

  const movies = data?.items || [];
  const genreName = data?.genre?.name;
  const isGenreView = Boolean(genreId);

  return (
    <div className="page-stack">
      <header className="space-y-4">
        <SectionHeader
          eyebrow={isGenreView ? 'Genre' : 'Catalog'}
          title={
            isGenreView
              ? genreName
                ? `Movies in ${genreName}`
                : 'Movies by genre'
              : 'Movies'
          }
          description={
            isGenreView
              ? 'Titles linked via IN_GENRE in CognoDB.'
              : 'Popular titles ranked by rating. Select a film to inspect cast, directors, genres, and graph recommendations.'
          }
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg flex-1">
            <SearchBar
              placeholder="Search for a specific title…"
              idPrefix="movies"
            />
          </div>
          {isGenreView ? (
            <Link to="/movies" className="btn-ghost shrink-0 self-start">
              Clear genre filter
            </Link>
          ) : null}
        </div>
      </header>

      {error ? (
        <ErrorBanner error={error} onRetry={reload} />
      ) : (
        <MovieGrid
          movies={movies}
          loading={loading}
          skeletonCount={12}
          emptyTitle={
            isGenreView ? 'No movies in this genre' : 'No movies in the graph'
          }
          emptyDescription={
            isGenreView
              ? 'This genre has no IN_GENRE links in the seed data.'
              : 'Run the seed script against CognoDB, then refresh this page.'
          }
          emptyAction={
            <Link to={isGenreView ? '/movies' : '/'} className="btn-ghost">
              {isGenreView ? 'All movies' : 'Back to home'}
            </Link>
          }
        />
      )}
    </div>
  );
}
