import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useAsync } from '../hooks/useAsync.js';
import { getMovieGraph, getMovies } from '../services/api.js';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import PersonCard from '../components/PersonCard.jsx';
import GenreChip from '../components/GenreChip.jsx';
import PosterImage from '../components/PosterImage.jsx';
import RatingBadge from '../components/RatingBadge.jsx';
import GraphCanvas from '../components/GraphCanvas.jsx';
import { formatYear } from '../utils/format.js';

function RelationGroup({ title, count, children }) {
  return (
    <section className="card-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
        <h3 className="font-display text-base font-semibold text-cinema-100 sm:text-lg">
          {title}
        </h3>
        <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs tabular-nums text-cinema-400">
          {count}
        </span>
      </div>
      {children}
    </section>
  );
}

export default function GraphExplorerPage() {
  const { movieId: routeMovieId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const paramId = searchParams.get('movieId');
  const selectedId = routeMovieId || paramId || 'movie-inception';

  const [picker, setPicker] = useState(selectedId);

  useEffect(() => {
    setPicker(selectedId);
  }, [selectedId]);

  const listState = useAsync(() => getMovies({ limit: 40 }), []);
  const graphState = useAsync(
    () => getMovieGraph(selectedId, { limit: 12 }),
    [selectedId],
  );

  const movieOptions = useMemo(
    () => listState.data?.items || [],
    [listState.data],
  );

  function onSelectMovie(e) {
    const id = e.target.value;
    setPicker(id);
    navigate(`/explore/${id}`);
  }

  function onNodeNavigate(movieId) {
    if (!movieId || movieId === selectedId) return;
    navigate(`/explore/${movieId}`);
  }

  const graph = graphState.data;
  const center = graph?.movie;
  const hasRelationships =
    (graph?.actors?.length || 0) +
      (graph?.directors?.length || 0) +
      (graph?.genres?.length || 0) +
      (graph?.similar?.length || 0) +
      (graph?.sharedCastMovies?.length || 0) >
    0;

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="Graph explorer"
        title="Relationship explorer"
        description="Force-directed view of a movie neighborhood: ACTED_IN, DIRECTED, IN_GENRE, SIMILAR_TO, plus multi-hop SHARED_CAST bridges."
      />

      <div className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div className="w-full max-w-md space-y-2">
          <label
            htmlFor="movie-picker"
            className="text-xs font-medium text-cinema-400"
          >
            Center movie node
          </label>
          <select
            id="movie-picker"
            value={picker}
            onChange={onSelectMovie}
            className="input-field"
          >
            {movieOptions.length === 0 && (
              <option value={selectedId}>{selectedId}</option>
            )}
            {movieOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} ({m.year})
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-cinema-400 max-w-sm">
          Data source:{' '}
          <code className="text-gold/90">GET /api/movies/:id/graph</code>
          . Click another movie node to walk multi-hop.
        </p>
      </div>

      {/* Visualization panel */}
      <section className="space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-xl font-semibold text-cinema-100">
            Graph visualization
          </h2>
          <p className="text-xs text-cinema-400">
            Movie ← Actors / Directors · Movie → Genres / Similar / Shared cast
          </p>
        </div>

        {graphState.loading && (
          <div className="card-surface">
            <LoadingState label="Loading graph from CognoDB…" />
          </div>
        )}

        {graphState.error && (
          <ErrorBanner error={graphState.error} onRetry={graphState.reload} />
        )}

        {!graphState.loading && !graphState.error && !center && (
          <EmptyState
            title="No graph data"
            description="Pick another movie or confirm the seed has been applied."
          />
        )}

        {!graphState.loading && !graphState.error && center && !hasRelationships && (
          <EmptyState
            title="No relationships for this movie"
            description="The center node exists but has no edges in the current graph."
            action={
              <Link to="/movies" className="btn-ghost">
                Browse movies
              </Link>
            }
          />
        )}

        {!graphState.loading &&
          !graphState.error &&
          center &&
          hasRelationships && (
            <GraphCanvas
              graphPayload={graph}
              height={Math.min(560, typeof window !== 'undefined' ? window.innerHeight * 0.55 : 480)}
              onNodeNavigate={onNodeNavigate}
            />
          )}
      </section>

      {/* Center summary + list fallback for accessibility / interview clarity */}
      {!graphState.loading && !graphState.error && center && (
        <div className="space-y-6">
          <div className="card-surface flex flex-col gap-5 p-5 sm:flex-row">
            <PosterImage
              src={center.posterUrl}
              alt={center.title}
              className="h-48 w-32 shrink-0 rounded-xl object-cover"
            />
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Center node · Movie
              </p>
              <h2 className="font-display text-2xl font-semibold text-cinema-100">
                {center.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-cinema-300">
                <span>{formatYear(center.year)}</span>
                <RatingBadge rating={center.rating} />
                <code className="rounded bg-white/5 px-2 py-0.5 text-xs text-cinema-400">
                  {center.id}
                </code>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/movies/${center.id}`} className="btn-ghost inline-flex">
                  Open movie details
                </Link>
              </div>
              <pre className="overflow-x-auto rounded-xl bg-cinema-950/80 p-3 text-[11px] leading-relaxed text-cinema-400">
{`Movie (${center.title})
├── ACTED_IN ← Actor     (${graph.actors?.length || 0})
├── DIRECTED ← Director  (${graph.directors?.length || 0})
├── IN_GENRE → Genre     (${graph.genres?.length || 0})
├── SIMILAR_TO → Movie   (${graph.similar?.length || 0})
└── SHARED_CAST → Movie  (${graph.sharedCastMovies?.length || 0})  // 2-hop`}
              </pre>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RelationGroup title="ACTED_IN · Cast" count={graph.actors?.length || 0}>
              {graph.actors?.length ? (
                <div className="space-y-2">
                  {graph.actors.map((a) => (
                    <PersonCard
                      key={a.id}
                      person={a}
                      type="Actor"
                      subtitle={a.character ? `as ${a.character}` : 'Actor'}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-cinema-400">No cast edges.</p>
              )}
            </RelationGroup>

            <RelationGroup
              title="DIRECTED · Directors"
              count={graph.directors?.length || 0}
            >
              {graph.directors?.length ? (
                <div className="space-y-2">
                  {graph.directors.map((d) => (
                    <PersonCard key={d.id} person={d} type="Director" />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-cinema-400">No director edges.</p>
              )}
            </RelationGroup>

            <RelationGroup title="IN_GENRE · Genres" count={graph.genres?.length || 0}>
              {graph.genres?.length ? (
                <div className="flex flex-wrap gap-2">
                  {graph.genres.map((g) => (
                    <GenreChip key={g.id || g.name} genre={g} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-cinema-400">No genre edges.</p>
              )}
            </RelationGroup>

            <RelationGroup
              title="SIMILAR_TO · Similar movies"
              count={graph.similar?.length || 0}
            >
              {graph.similar?.length ? (
                <ul className="space-y-2">
                  {graph.similar.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => onNodeNavigate(m.id)}
                        className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-cinema-900/50 px-3 py-2 text-left text-sm transition hover:border-gold/30"
                      >
                        <span className="text-cinema-100">{m.title}</span>
                        <span className="text-xs text-gold">
                          score {m.score ?? '—'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-cinema-400">No similarity edges.</p>
              )}
            </RelationGroup>
          </div>

          <RelationGroup
            title="SHARED_CAST · 2-hop bridges"
            count={graph.sharedCastMovies?.length || 0}
          >
            <p className="mb-4 text-sm text-cinema-400">
              Multi-hop path: Movie ← ACTED_IN — Actor — ACTED_IN → Movie.
              Shown as dashed edges in the canvas.
            </p>
            {graph.sharedCastMovies?.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {graph.sharedCastMovies.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onNodeNavigate(m.id)}
                    className="rounded-xl border border-white/5 bg-cinema-900/50 p-4 text-left transition hover:border-gold/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-cinema-100">{m.title}</p>
                        <p className="mt-1 text-xs text-cinema-400">
                          {formatYear(m.year)}
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gold">
                        Re-center
                      </span>
                    </div>
                    {m.viaActors?.length ? (
                      <p className="mt-3 text-xs text-cinema-300">
                        via {m.viaActors.join(', ')}
                      </p>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-cinema-400">No shared-cast bridges.</p>
            )}
          </RelationGroup>
        </div>
      )}
    </div>
  );
}
