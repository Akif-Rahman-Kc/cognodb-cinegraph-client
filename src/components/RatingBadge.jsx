import { formatRating } from '../utils/format.js';

export default function RatingBadge({ rating, className = '' }) {
  const value = formatRating(rating);
  if (!value) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md bg-cinema-950/75 px-2 py-1 text-xs font-semibold tabular-nums text-gold backdrop-blur-sm ${className}`}
      title={`Rating ${value} out of 10`}
    >
      <span aria-hidden className="text-[0.65rem]">
        ★
      </span>
      <span>
        <span className="sr-only">Rating </span>
        {value}
      </span>
    </span>
  );
}
