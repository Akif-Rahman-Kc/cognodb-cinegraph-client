import { Link } from 'react-router-dom';
import PosterImage from './PosterImage.jsx';
import RatingBadge from './RatingBadge.jsx';
import { formatYear } from '../utils/format.js';

export default function MovieCard({ movie, compact = false }) {
  if (!movie?.id) return null;

  const title = movie.title || movie.name || 'Untitled';
  const year = formatYear(movie.year);
  const to = `/movies/${movie.id}`;
  const label = `${title}${year !== '—' ? `, ${year}` : ''}`;

  return (
    <Link
      to={to}
      aria-label={label}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.06] bg-cinema-850/90 shadow-card outline-none transition-colors hover:border-gold/30 hover:bg-cinema-800/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold/70"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-cinema-800">
        <PosterImage
          src={movie.posterUrl}
          alt=""
          className="h-full w-full transition-opacity duration-200 group-hover:opacity-95"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-cinema-950/95 via-cinema-950/40 to-transparent px-2.5 pb-2.5 pt-10">
          <RatingBadge rating={movie.rating} />
        </div>
      </div>

      <div className={compact ? 'space-y-0.5 p-2.5' : 'space-y-1 p-3'}>
        <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-cinema-100 group-hover:text-gold sm:text-[0.9375rem]">
          {title}
        </h3>
        <p className="text-xs text-cinema-400 tabular-nums">{year}</p>

        {movie.reasons?.length ? (
          <ul className="flex flex-wrap gap-1 pt-1">
            {movie.reasons.slice(0, 2).map((reason) => (
              <li
                key={reason}
                className="rounded bg-gold-soft px-1.5 py-0.5 text-[10px] font-medium leading-tight text-gold"
              >
                {reason}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
