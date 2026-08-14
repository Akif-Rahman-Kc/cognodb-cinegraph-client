import { Link } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import { getMovies, getHealth } from '../services/api.js';
import SearchBar from '../components/SearchBar.jsx';
import MovieGrid from '../components/MovieGrid.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import GenreChip from '../components/GenreChip.jsx';

const FEATURED_GENRES = [
  { id: 'genre-sci-fi', name: 'Sci-Fi' },
  { id: 'genre-drama', name: 'Drama' },
  { id: 'genre-thriller', name: 'Thriller' },
  { id: 'genre-crime', name: 'Crime' },
  { id: 'genre-action', name: 'Action' },
  { id: 'genre-horror', name: 'Horror' },
  { id: 'genre-comedy', name: 'Comedy' },
  { id: 'genre-adventure', name: 'Adventure' },
];

export default function HomePage() {
  const moviesState = useAsync(() => getMovies({ limit: 10 }), []);
  const healthState = useAsync(() => getHealth(), []);

  const movies = moviesState.data?.items || [];
  const dbOk = healthState.data?.database?.ok;

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Hero */}
      <section className="border-b border-white/[0.06] bg-hero-grid pb-12 pt-2 sm:pb-14 sm:pt-4">
        <div className="page-container grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12">
          <div className="space-y-5 sm:space-y-6">
            <p className="eyebrow">Graph-powered cinema discovery</p>
            <h1 className="font-display text-[2rem] font-semibold leading-[1.15] tracking-tight text-cinema-100 sm:text-4xl lg:text-[2.75rem]">
              See how films connect through cast, directors, and genres.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-cinema-300 sm:text-base">
              CineGraph explores movie relationships on{' '}
              <span className="text-cinema-100">CognoDB</span>. Follow multi-hop
              paths to recommendations that are awkward to express as flat SQL
              joins.
            </p>

            <div className="max-w-xl pt-1">
              <SearchBar size="lg" idPrefix="home" />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link to="/movies" className="btn-primary">
                Browse movies
              </Link>
              <Link to="/explore" className="btn-ghost">
                Graph explorer
              </Link>
            </div>

            {!healthState.loading && (
              <p className="flex items-center gap-2 text-xs text-cinema-400">
                <span
                  className={[
                    'status-dot',
                    healthState.error
                      ? 'bg-rose'
                      : dbOk
                        ? 'bg-emerald-400'
                        : 'bg-amber-400',
                  ].join(' ')}
                  aria-hidden
                />
                <span>
                  {healthState.error
                    ? 'API unavailable — start the Express server'
                    : dbOk
                      ? 'API connected to CognoDB'
                      : healthState.data?.database?.message ||
                        'CognoDB unavailable — check credentials and URI'}
                </span>
              </p>
            )}
          </div>

          <aside className="card-surface p-5 sm:p-6" aria-labelledby="why-graph">
            <h2
              id="why-graph"
              className="font-display text-lg font-semibold text-cinema-100"
            >
              Why a graph?
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-cinema-300">
              <li className="flex gap-3">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
                <span>
                  <strong className="font-medium text-cinema-100">
                    Multi-hop paths
                  </strong>
                  — actor → movie → co-actor → another film in one traversal.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
                <span>
                  <strong className="font-medium text-cinema-100">
                    Explainable recommendations
                  </strong>
                  — same director, shared cast, genres, similarity edges.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
                <span>
                  <strong className="font-medium text-cinema-100">
                    Relationship-first UI
                  </strong>
                  — explore neighborhoods, not isolated rows.
                </span>
              </li>
            </ul>
            <Link
              to="/movies/movie-inception"
              className="link-quiet mt-5 inline-flex"
            >
              Start with Inception
            </Link>
          </aside>
        </div>
      </section>

      {/* Popular */}
      <section className="page-container">
        <SectionHeader
          eyebrow="Featured"
          title="Popular movies"
          description="Highest-rated titles from the seeded graph. Open a card to walk its neighborhood."
          actionTo="/movies"
          actionLabel="View all"
        />

        {moviesState.error ? (
          <ErrorBanner error={moviesState.error} onRetry={moviesState.reload} />
        ) : (
          <MovieGrid
            movies={movies}
            loading={moviesState.loading}
            skeletonCount={10}
          />
        )}
      </section>

      {/* Genres */}
      <section className="page-container">
        <SectionHeader
          eyebrow="Browse"
          title="Genres"
          description="Search by genre name to surface connected titles."
        />
        <div className="flex flex-wrap gap-2" role="list">
          {FEATURED_GENRES.map((g) => (
            <div key={g.id} role="listitem">
              <GenreChip genre={g} />
            </div>
          ))}
        </div>
      </section>

      {/* Graph explainer */}
      <section className="page-container pb-2">
        <div className="card-surface grid gap-8 p-5 sm:p-7 lg:grid-cols-2 lg:gap-10">
          <div className="space-y-3">
            <p className="eyebrow">Graph exploration</p>
            <h2 className="font-display text-xl font-semibold text-cinema-100 sm:text-2xl">
              Follow the edges
            </h2>
            <p className="body-muted">
              Inspect cast and directors, then jump into shared-cast bridges and
              multi-signal recommendations via{' '}
              <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.75rem] text-gold">
                GET /api/movies/:id/graph
              </code>
              .
            </p>
            <Link
              to="/explore/movie-inception"
              className="btn-primary mt-2 inline-flex"
            >
              Explore Inception graph
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { title: 'ACTED_IN', text: 'People to titles, with roles.' },
              { title: 'DIRECTED', text: 'Filmographies and same-director recs.' },
              { title: 'IN_GENRE', text: 'Hub nodes bridging many movies.' },
              { title: 'SIMILAR_TO', text: 'Weighted similarity between films.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-white/[0.06] bg-cinema-900/70 p-3.5"
              >
                <p className="font-mono text-[0.7rem] font-semibold tracking-wide text-gold">
                  {item.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-cinema-300">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
