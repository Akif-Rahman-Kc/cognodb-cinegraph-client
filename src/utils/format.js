/**
 * Shared display helpers.
 */

export function formatYear(year) {
  if (year === null || year === undefined || year === '') return '—';
  return String(year);
}

export function formatRating(rating) {
  if (rating === null || rating === undefined || rating === '') return null;
  const n = Number(rating);
  if (Number.isNaN(n)) return String(rating);
  return n.toFixed(1);
}

export function truncate(text, max = 160) {
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

/**
 * Stable placeholder when poster/profile is missing or fails.
 */
export function placeholderImage(label = 'CineGraph', w = 400, h = 600) {
  const bg = '12151d';
  const fg = 'e8c47c';
  const text = encodeURIComponent(String(label).slice(0, 18));
  return `https://placehold.co/${w}x${h}/${bg}/${fg}?text=${text}&font=source-sans-pro`;
}

export function entityPath(type, id) {
  switch (type) {
    case 'Movie':
      return `/movies/${id}`;
    case 'Actor':
      return `/actors/${id}`;
    case 'Director':
      return `/directors/${id}`;
    case 'Genre':
      return `/movies?genre=${encodeURIComponent(id)}`;
    default:
      return '/';
  }
}
