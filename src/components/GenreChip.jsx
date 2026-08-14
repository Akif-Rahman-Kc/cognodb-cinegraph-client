import { Link } from 'react-router-dom';

/**
 * Genre pill. Prefer linking by stable genre id to /movies?genre=
 * so the catalog can load via IN_GENRE (not free-text search).
 */
export default function GenreChip({ genre, to }) {
  if (!genre) return null;
  const name = genre.name || genre;
  const id = genre.id;

  const href =
    to ||
    (id
      ? `/movies?genre=${encodeURIComponent(id)}`
      : name
        ? `/search?q=${encodeURIComponent(name)}`
        : null);

  if (href) {
    return (
      <Link to={href} className="chip">
        {name}
      </Link>
    );
  }

  return (
    <span className="chip cursor-default hover:border-white/10 hover:text-cinema-200">
      {name}
    </span>
  );
}
