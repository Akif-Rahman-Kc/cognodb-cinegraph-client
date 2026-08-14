import { Link } from 'react-router-dom';
import PosterImage from './PosterImage.jsx';
import { formatYear } from '../utils/format.js';

export default function PersonCard({
  person,
  type = 'Actor',
  subtitle,
  meta,
}) {
  if (!person?.id) return null;

  const name = person.name || 'Unknown';
  const to =
    type === 'Director' ? `/directors/${person.id}` : `/actors/${person.id}`;
  const image = person.profileUrl || person.image;
  const secondary =
    subtitle ||
    (person.birthYear ? `Born ${formatYear(person.birthYear)}` : type);

  return (
    <Link
      to={to}
      aria-label={`${name}, ${type}`}
      className="group flex gap-3 rounded-xl border border-white/[0.06] bg-cinema-850/90 p-3 shadow-card outline-none transition-colors hover:border-gold/30 hover:bg-cinema-800/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold/70"
    >
      <PosterImage
        src={image}
        alt=""
        width={120}
        height={120}
        className="h-14 w-14 shrink-0 rounded-lg object-cover sm:h-16 sm:w-16"
      />
      <div className="min-w-0 flex-1 self-center">
        <p className="truncate text-sm font-semibold text-cinema-100 group-hover:text-gold">
          {name}
        </p>
        <p className="mt-0.5 truncate text-xs text-cinema-400">{secondary}</p>
        {meta ? (
          <p className="mt-1 truncate text-xs text-cinema-300">{meta}</p>
        ) : null}
        {person.character && !subtitle ? (
          <p className="mt-1 truncate text-xs italic text-cinema-400">
            as {person.character}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
