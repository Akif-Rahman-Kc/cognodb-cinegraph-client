import { Link, useParams } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import { getActor } from '../services/api.js';
import PosterImage from '../components/PosterImage.jsx';
import PersonCard from '../components/PersonCard.jsx';
import MovieGrid from '../components/MovieGrid.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { DetailHeroSkeleton, PersonGridSkeleton } from '../components/Skeleton.jsx';
import { formatYear } from '../utils/format.js';

export default function ActorDetailsPage() {
  const { id } = useParams();
  const { data: actor, error, loading, reload } = useAsync(
    () => getActor(id, { limit: 16 }),
    [id],
  );

  if (loading) {
    return (
      <div className="page-stack">
        <DetailHeroSkeleton />
        <PersonGridSkeleton count={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-stack">
        <ErrorBanner error={error} onRetry={reload} />
        <Link to="/search" className="link-quiet">
          Search people
        </Link>
      </div>
    );
  }

  if (!actor) {
    return (
      <div className="page-stack">
        <EmptyState
          title="Actor not found"
          action={
            <Link to="/search" className="btn-ghost">
              Search
            </Link>
          }
        />
      </div>
    );
  }

  const movies = (actor.movies || []).map((m) => ({
    ...m,
    id: m.id || m.movieId,
  }));
  const coActors = actor.coActors || [];
  const viaMovies = (actor.moviesViaCoActors || []).map((m) => ({
    ...m,
    id: m.id || m.movieId,
    reasons: m.viaCoActors?.slice(0, 2).map((n) => `via ${n}`),
  }));

  return (
    <div className="page-stack">
      <section className="grid gap-6 sm:grid-cols-[140px_1fr] sm:items-start sm:gap-8">
        <PosterImage
          src={actor.profileUrl}
          alt=""
          width={320}
          height={320}
          className="mx-auto h-36 w-36 rounded-xl object-cover shadow-card sm:mx-0 sm:h-40 sm:w-40"
        />
        <div className="space-y-2.5">
          <p className="eyebrow">Actor</p>
          <h1 className="page-title">{actor.name}</h1>
          <p className="text-sm text-cinema-400">
            {actor.birthYear
              ? `Born ${formatYear(actor.birthYear)}`
              : 'Birth year unavailable'}
            {actor.movieCount != null ? ` · ${actor.movieCount} films in graph` : ''}
          </p>
          <p className="body-muted max-w-2xl">
            Filmography, co-stars (2-hop), and movies discovered through co-actors
            (3-hop traversal).
          </p>
        </div>
      </section>

      <section>
        <SectionHeader
          title="Filmography"
          description="Movies connected by ACTED_IN, including character names."
        />
        <MovieGrid
          movies={movies}
          emptyTitle="No movies linked"
          emptyDescription="This actor has no ACTED_IN relationships in the seed."
        />
      </section>

      <section>
        <SectionHeader
          eyebrow="2-hop"
          title="Related actors"
          description="Co-actors who share at least one movie — classic collaboration neighborhood."
        />
        {coActors.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {coActors.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                type="Actor"
                meta={
                  person.sharedCount
                    ? `${person.sharedCount} shared film${person.sharedCount > 1 ? 's' : ''}`
                    : undefined
                }
                subtitle={
                  person.sharedMovies?.[0]?.title
                    ? `e.g. ${person.sharedMovies[0].title}`
                    : 'Co-actor'
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No co-actors found"
            description="Not enough overlapping cast in the current graph."
          />
        )}
      </section>

      <section>
        <SectionHeader
          eyebrow="3-hop multi-hop"
          title="Discover via co-actors"
          description="Actor → Movie → Co-actor → Other movie — films this person did not appear in."
        />
        <MovieGrid
          movies={viaMovies}
          emptyTitle="No multi-hop discoveries"
          emptyDescription="Co-actors may not have additional films outside this actor's filmography."
        />
      </section>
    </div>
  );
}
