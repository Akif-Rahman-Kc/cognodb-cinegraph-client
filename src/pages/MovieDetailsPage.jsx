import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import {
  getMovie,
  getMovieRecommendations,
  getMovieGraph,
} from '../services/api.js';
import PosterImage from '../components/PosterImage.jsx';
import RatingBadge from '../components/RatingBadge.jsx';
import GenreChip from '../components/GenreChip.jsx';
import PersonCard from '../components/PersonCard.jsx';
import MovieGrid from '../components/MovieGrid.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import GraphCanvas from '../components/GraphCanvas.jsx';
import { DetailHeroSkeleton } from '../components/Skeleton.jsx';
import { formatYear, truncate } from '../utils/format.js';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const movieState = useAsync(() => getMovie(id), [id]);
  // Only fetch secondary data after the movie itself loads successfully
  // (avoids wasted 404s / error noise for invalid ids).
  const movieReady = Boolean(movieState.data?.id) && !movieState.error;

  const recState = useAsync(async () => {
    if (!movieReady) return null;
    return getMovieRecommendations(id, { limit: 8 });
  }, [id, movieReady]);

  const graphState = useAsync(async () => {
    if (!movieReady) return null;
    return getMovieGraph(id, { limit: 8 });
  }, [id, movieReady]);

  if (movieState.loading) {
    return (
      <div className="page-stack">
        <DetailHeroSkeleton />
      </div>
    );
  }

  if (movieState.error) {
    return (
      <div className="page-stack">
        <ErrorBanner error={movieState.error} onRetry={movieState.reload} />
        <Link to="/movies" className="link-quiet">
          Back to movies
        </Link>
      </div>
    );
  }

  const movie = movieState.data;
  if (!movie) {
    return (
      <div className="page-stack">
        <EmptyState
          title="Movie not found"
          action={
            <Link to="/movies" className="btn-ghost">
              Browse movies
            </Link>
          }
        />
      </div>
    );
  }

  const recommendations = recState.data?.items || [];
  const graph = graphState.data;
  const sharedCastMovies = graph?.sharedCastMovies || [];

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Hero detail */}
      <section className="page-container">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-[220px_1fr] lg:items-start">
          <PosterImage
            src={movie.posterUrl}
            alt=""
            className="mx-auto w-full max-w-[200px] rounded-xl shadow-card sm:max-w-[220px] lg:mx-0"
          />

          <div className="space-y-5">
            <div className="space-y-2.5">
              <p className="eyebrow">Movie</p>
              <h1 className="page-title">{movie.title}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-cinema-300">
                <span className="tabular-nums">{formatYear(movie.year)}</span>
                <RatingBadge rating={movie.rating} />
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-cinema-300 sm:text-base">
              {movie.description || 'No description available.'}
            </p>

            {movie.genres?.length ? (
              <div className="flex flex-wrap gap-2">
                {movie.genres.map((g) => (
                  <GenreChip key={g.id || g.name} genre={g} />
                ))}
              </div>
            ) : null}

            {movie.directors?.length ? (
              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cinema-400">
                  Director{movie.directors.length > 1 ? 's' : ''}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {movie.directors.map((d) => (
                    <Link
                      key={d.id}
                      to={`/directors/${d.id}`}
                      className="chip"
                    >
                      {d.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to={`/explore/${movie.id}`} className="btn-primary">
                Open relationship explorer
              </Link>
              <Link to="/movies" className="btn-ghost">
                All movies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cast */}
      <section className="page-container">
        <SectionHeader
          title="Cast"
          description="Actors linked via ACTED_IN, with character names as relationship properties."
        />
        {movie.cast?.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {movie.cast.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                type="Actor"
                subtitle={person.character ? `as ${person.character}` : 'Actor'}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No cast linked" description="This movie has no ACTED_IN edges in the seed." />
        )}
      </section>

      {/* Recommendations */}
      <section className="page-container">
        <SectionHeader
          eyebrow="Graph recommendations"
          title="You may also like"
          description="Multi-signal ranking: SIMILAR_TO, shared genres, shared cast, and same director — with explainable reasons."
        />
        {recState.error && (
          <ErrorBanner error={recState.error} onRetry={recState.reload} />
        )}
        {!recState.error && (
          <MovieGrid
            movies={recommendations}
            loading={recState.loading}
            skeletonCount={8}
            emptyTitle="No recommendations yet"
            emptyDescription="Not enough overlapping paths for this title."
          />
        )}
      </section>

      {/* Graph neighborhood visualization */}
      <section className="page-container space-y-6">
        <SectionHeader
          eyebrow="Graph"
          title="Relationship graph"
          description="Force-directed neighborhood from CognoDB: ACTED_IN, DIRECTED, IN_GENRE, SIMILAR_TO, and multi-hop SHARED_CAST."
          actionTo={`/explore/${movie.id}`}
          actionLabel="Open full explorer"
        />
        {graphState.loading && <LoadingState label="Loading graph…" />}
        {graphState.error && (
          <ErrorBanner error={graphState.error} onRetry={graphState.reload} />
        )}
        {!graphState.loading && !graphState.error && graph && (
          <GraphCanvas
            graphPayload={graph}
            height={420}
            onNodeNavigate={(movieId) => {
              if (movieId && movieId !== movie.id) {
                navigate(`/explore/${movieId}`);
              }
            }}
          />
        )}

        <SectionHeader
          eyebrow="Relationships"
          title="Connected through shared cast"
          description="2-hop bridges: this movie ← ACTED_IN — actor — ACTED_IN → other movies."
        />
        {!graphState.loading && !graphState.error && (
          <>
            {sharedCastMovies.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {sharedCastMovies.map((item) => (
                  <Link
                    key={item.id}
                    to={`/movies/${item.id}`}
                    className="card-surface p-4 transition hover:border-gold/25"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-cinema-100">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-cinema-400">
                          {formatYear(item.year)}
                          {item.rating != null ? ` · ★ ${item.rating}` : ''}
                        </p>
                      </div>
                      <span className="rounded-md bg-gold-soft px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-gold">
                        Shared cast
                      </span>
                    </div>
                    {item.viaActors?.length ? (
                      <p className="mt-3 text-xs leading-relaxed text-cinema-300">
                        via {item.viaActors.slice(0, 4).join(', ')}
                        {item.viaActors.length > 4 ? '…' : ''}
                      </p>
                    ) : null}
                    {item.posterUrl ? null : (
                      <p className="mt-2 text-xs text-cinema-400">
                        {truncate(item.title, 40)}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No shared-cast bridges"
                description="Try another title with overlapping actors."
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}
