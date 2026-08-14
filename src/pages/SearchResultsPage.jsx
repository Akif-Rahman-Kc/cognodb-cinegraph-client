import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import { search } from '../services/api.js';
import SearchBar from '../components/SearchBar.jsx';
import MovieCard from '../components/MovieCard.jsx';
import PersonCard from '../components/PersonCard.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { SearchListSkeleton } from '../components/Skeleton.jsx';
import { entityPath } from '../utils/format.js';

function TypeBadge({ type }) {
  const styles = {
    Movie: 'bg-rose-soft text-rose',
    Actor: 'bg-gold-soft text-gold',
    Director: 'bg-white/[0.08] text-cinema-200',
    Genre: 'bg-emerald-500/15 text-emerald-300',
  };
  return (
    <span
      className={`inline-flex shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[type] || 'bg-white/10 text-cinema-300'}`}
    >
      {type}
    </span>
  );
}

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const q = (params.get('q') || '').trim();

  const { data, error, loading, reload } = useAsync(
    () => {
      if (!q) return Promise.resolve(null);
      return search(q, { limit: 30 });
    },
    [q],
  );

  useEffect(() => {
    document.title = q
      ? `Search: ${q} · CineGraph`
      : 'Search · CineGraph';
    return () => {
      document.title = 'CineGraph — Movie Relationship Explorer';
    };
  }, [q]);

  const items = data?.items || [];
  const movies =
    data?.grouped?.movies || items.filter((i) => i.type === 'Movie');
  const actors =
    data?.grouped?.actors || items.filter((i) => i.type === 'Actor');
  const directors =
    data?.grouped?.directors || items.filter((i) => i.type === 'Director');
  const genres =
    data?.grouped?.genres || items.filter((i) => i.type === 'Genre');

  return (
    <div className="page-stack">
      <header className="space-y-4">
        <SectionHeader
          eyebrow="Search"
          title={q ? `Results for “${q}”` : 'Search the graph'}
          description="Find movies, actors, and directors. Results are grouped by node type."
        />
        <div className="max-w-xl">
          <SearchBar
            initialQuery={q}
            autoFocus={!q}
            idPrefix="search-page"
          />
        </div>
      </header>

      {!q && (
        <EmptyState
          title="Enter a search term"
          description="Try “Nolan”, “Inception”, or “DiCaprio”."
        />
      )}

      {q && loading && <SearchListSkeleton count={7} />}

      {q && error && <ErrorBanner error={error} onRetry={reload} />}

      {q && !loading && !error && items.length === 0 && (
        <EmptyState
          title="No matches"
          description="Nothing in the graph matched that query. Try a shorter term."
          action={
            <Link to="/movies" className="btn-ghost">
              Browse movies
            </Link>
          }
        />
      )}

      {q && !loading && !error && items.length > 0 && (
        <div className="space-y-12">
          <section aria-labelledby="all-matches-heading" className="space-y-3">
            <h2
              id="all-matches-heading"
              className="text-xs font-semibold uppercase tracking-wider text-cinema-400"
            >
              All matches
              <span className="ml-1.5 tabular-nums text-cinema-300">
                ({items.length})
              </span>
            </h2>
            <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.06] bg-cinema-850/70">
              {items.map((item) => (
                <li key={`${item.type}-${item.id}`}>
                  <Link
                    to={entityPath(item.type, item.id)}
                    className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <TypeBadge type={item.type} />
                        <p className="truncate text-sm font-medium text-cinema-100">
                          {item.name}
                        </p>
                      </div>
                      {item.subtitle ? (
                        <p className="mt-1 line-clamp-1 text-xs text-cinema-400">
                          {item.subtitle}
                        </p>
                      ) : null}
                    </div>
                    {item.year != null ? (
                      <span className="shrink-0 text-xs tabular-nums text-cinema-400">
                        {item.year}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {movies.length > 0 && (
            <section aria-labelledby="movies-heading">
              <SectionHeader
                title="Movies"
                description={`${movies.length} title${movies.length === 1 ? '' : 's'}`}
                as="h2"
              />
              <ul className="grid list-none grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {movies.map((m) => (
                  <li key={m.id}>
                    <MovieCard
                      movie={{
                        id: m.id,
                        title: m.name,
                        year: m.year,
                        rating: m.rating,
                        posterUrl: m.image,
                      }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {actors.length > 0 && (
            <section aria-labelledby="actors-heading">
              <SectionHeader
                title="Actors"
                description={`${actors.length} person${actors.length === 1 ? '' : 's'}`}
                as="h2"
              />
              <ul className="grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {actors.map((a) => (
                  <li key={a.id}>
                    <PersonCard
                      person={{
                        id: a.id,
                        name: a.name,
                        birthYear: a.year,
                        profileUrl: a.image,
                      }}
                      type="Actor"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {directors.length > 0 && (
            <section aria-labelledby="directors-heading">
              <SectionHeader
                title="Directors"
                description={`${directors.length} person${directors.length === 1 ? '' : 's'}`}
                as="h2"
              />
              <ul className="grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {directors.map((d) => (
                  <li key={d.id}>
                    <PersonCard
                      person={{
                        id: d.id,
                        name: d.name,
                        birthYear: d.year,
                        profileUrl: d.image,
                      }}
                      type="Director"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {genres.length > 0 && (
            <section aria-labelledby="genres-heading">
              <SectionHeader
                title="Genres"
                description={`${genres.length} genre${genres.length === 1 ? '' : 's'}`}
                as="h2"
              />
              <ul className="flex list-none flex-wrap gap-2">
                {genres.map((g) => (
                  <li key={g.id}>
                    <Link to={entityPath('Genre', g.id)} className="chip">
                      {g.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
