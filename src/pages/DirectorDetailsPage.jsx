import { Link, useParams } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import { getDirector } from '../services/api.js';
import PosterImage from '../components/PosterImage.jsx';
import PersonCard from '../components/PersonCard.jsx';
import MovieGrid from '../components/MovieGrid.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { DetailHeroSkeleton } from '../components/Skeleton.jsx';
import { formatYear } from '../utils/format.js';

export default function DirectorDetailsPage() {
  const { id } = useParams();
  const { data: director, error, loading, reload } = useAsync(
    () => getDirector(id, { limit: 16 }),
    [id],
  );

  if (loading) {
    return (
      <div className="page-stack">
        <DetailHeroSkeleton />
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

  if (!director) {
    return (
      <div className="page-stack">
        <EmptyState
          title="Director not found"
          action={
            <Link to="/search" className="btn-ghost">
              Search
            </Link>
          }
        />
      </div>
    );
  }

  const movies = (director.movies || []).map((m) => ({
    ...m,
    id: m.id || m.movieId,
  }));
  const frequentActors = director.frequentActors || [];

  return (
    <div className="page-stack">
      <section className="grid gap-6 sm:grid-cols-[140px_1fr] sm:items-start sm:gap-8">
        <PosterImage
          src={director.profileUrl}
          alt=""
          width={320}
          height={320}
          className="mx-auto h-36 w-36 rounded-xl object-cover shadow-card sm:mx-0 sm:h-40 sm:w-40"
        />
        <div className="space-y-2.5">
          <p className="eyebrow">Director</p>
          <h1 className="page-title">{director.name}</h1>
          <p className="text-sm text-cinema-400">
            {director.birthYear
              ? `Born ${formatYear(director.birthYear)}`
              : 'Birth year unavailable'}
            {director.movieCount != null
              ? ` · ${director.movieCount} directed films in graph`
              : ''}
          </p>
          <p className="body-muted max-w-2xl">
            Directed films via DIRECTED edges, plus frequent collaborators
            (2-hop director → movie ← actor).
          </p>
        </div>
      </section>

      <section>
        <SectionHeader
          title="Directed movies"
          description="Filmography ordered by year from the graph."
        />
        <MovieGrid
          movies={movies}
          emptyTitle="No directed movies"
          emptyDescription="This director has no DIRECTED relationships in the seed."
        />
      </section>

      <section>
        <SectionHeader
          eyebrow="Collaborators"
          title="Frequent actors"
          description="Actors who appear most often in this director's films."
        />
        {frequentActors.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {frequentActors.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                type="Actor"
                meta={
                  person.filmCount
                    ? `${person.filmCount} collaboration${person.filmCount > 1 ? 's' : ''}`
                    : undefined
                }
                subtitle={
                  person.films?.[0] ? `e.g. ${person.films[0]}` : 'Collaborator'
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No collaborators found"
            description="Cast data may be sparse for this director in the seed."
          />
        )}
      </section>
    </div>
  );
}
